import { Avatar, Box, Button, FormControl, IconButton, Spinner, Text, Textarea, useToast } from "@chakra-ui/react";
import { useChat } from "../../context/ChatContext";
import { ArrowBackIcon, ArrowForwardIcon, AttachmentIcon } from "@chakra-ui/icons";
import { getSender, getSenderFull } from "../../Config/chatLogic";
import { UpdateGroupChatModal } from "./UpdateGroupChatModal";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { ScrollableChat } from "./ScrollableChat";
import { uploadToCloudinary } from "../../Config/uploadToCloudinary";
import { FilePreviewUploader } from "../FilePreviewUploader";


export const SingleChat = ({ fetchAgain, setFetchAgain }) => {
    const { user, selectedChat, setSelectedChat, socket } = useChat();
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [newMessage, setNewMessage] = useState("");
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [editMessage, setEditMessage] = useState(null);
    const [typing, setTyping] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const toast = useToast();
    const textareaRef = useRef();
    const typingTimeoutRef = useRef(null);
    const selectedChatRef = useRef();

    useEffect(() => {
        selectedChatRef.current = selectedChat;
    }, [selectedChat]);


    useEffect(() => {
        if (!socket) return;

        const handleUpdate = (updatedMsg) => {
            setMessages(prev =>
                prev.map(m =>
                    m._id.toString() === updatedMsg._id.toString() ? updatedMsg : m
                )
            );
        };

        const handleDelete = (deletedMessageId) => {
            setMessages(prev =>
                prev.filter(m => m._id.toString() !== deletedMessageId.toString())
            );
        };

        const handleTyping = () => setIsTyping(true);
        const handleStopTyping = () => setIsTyping(false);

        socket.on("message-updated", handleUpdate);
        socket.on("message-deleted", handleDelete);
        socket.on("typing", handleTyping);
        socket.on("stop-typing", handleStopTyping);

        return () => {
            socket.off("message-updated", handleUpdate);
            socket.off("message-deleted", handleDelete);
            socket.off("typing", handleTyping);
            socket.off("stop-typing", handleStopTyping);
        };
    }, [socket]);

    useEffect(() => {
        if (!socket) return;

        // SingleChat.js ke andar handleMessage ko aise update karein
        const handleMessage = async (msg) => {
            // console.log("📩 MESSAGE RECEIVED IN SINGLECHAT:", msg);

            if (msg.sender._id === user._id) return;

            // Check karein ki kya ye message usi chat ka hai jo open hai
            if (!selectedChatRef.current || selectedChatRef.current._id !== msg.chat._id) {
                return;
            }

            // Real-time "Read" update: Jaise hi message screen par aaye
            try {
                await axios.put(`/api/message/read/${msg.chat._id}`, {}, { withCredentials: true });
            } catch (err) {
                console.log("Error marking as read:", err);
            }

            setMessages(prev => {
                const exists = prev.some(m => m._id === msg._id);
                if (exists) return prev;
                return [...prev, msg];
            });
        };

        socket.on("message-received", handleMessage);

        return () => {
            socket.off("message-received", handleMessage);
        };
    }, [user, socket]);

    // JOIN CHAT timing
    useEffect(() => {
        if (!socket || !selectedChat?._id) return;

        const chatId = selectedChat._id.toString();

        console.log("👉 JOIN ROOM:", chatId);

        socket.emit("join-chat", chatId);

        return () => {
            socket.emit("leave-chat", chatId);
        };
    }, [socket, selectedChat]);

    // Socket listener: Jab receiver message padh le, toh ticks blue kar do
    useEffect(() => {
        if (!socket) return;

        const handleReadUpdate = ({ chatId, userId, messageIds }) => {
            if (!messageIds || messageIds.length === 0) return;

            if (selectedChatRef.current?._id === chatId) {
                setMessages(prev => {
                    // Naya array banayein taaki reference change ho
                    return prev.map(m => {
                        if (messageIds.includes(m._id.toString())) {
                            const alreadyRead = m.readBy?.some(u =>
                                (u._id?.toString() || u.toString()) === userId.toString()
                            );

                            if (!alreadyRead) {
                                // Create a NEW object for the message
                                return {
                                    ...m,
                                    readBy: [...(m.readBy || []), { _id: userId }]
                                };
                            }
                        }
                        return m;
                    });
                });
            }
        };
        socket.on("messages-marked-read", handleReadUpdate);
        return () => {
            socket.off("messages-marked-read", handleReadUpdate);
        };
    }, [socket, selectedChat]);

    // ---------------- FETCH MESSAGES ----------------
    const fetchMessages = async () => {
        if (!selectedChat?._id) return;
        try {
            setLoading(true);
            const { data } = await axios.get(`/api/message/${selectedChat._id}`, { withCredentials: true });
            setMessages(data);

            // --- NEW LOGIC START ---
            // Jab receiver chat kholta hai, toh backend ko bolo ki sab "Read" ho gaye
            // Isse sender ko real-time mein double tick mil jayega
            await axios.put(`/api/message/read/${selectedChat._id}`, {}, {
                withCredentials: true
            });
            // --- NEW LOGIC END ---

        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (selectedChat) {
            setMessages([]);
            fetchMessages();
        }
    }, [selectedChat]);

    useEffect(() => {
        if (!selectedChat) {
            setMessages([]);
        }
    }, [selectedChat]);


    // -------------------SEND MESSAGE-------------------
    const sendMessage = async () => {
        if (!newMessage.trim() && selectedFiles.length === 0) return;
        try {
            let data;
            if (editMessage) {
                const res = await axios.put(`/api/message/update/${editMessage._id}`, { content: newMessage }, { withCredentials: true });
                data = res.data;
                setMessages(prev => prev.map(m => m._id === data._id ? data : m));
                setEditMessage(null);

            } else {
                // --- NEW CLIENT-SIDE FILE UPLOAD LOGIC ---
                let attachments = [];

                if (selectedFiles.length > 0) {
                    const uploadPromises = selectedFiles.map(item =>
                        uploadToCloudinary(item.file, user.email)
                    );

                    const results = await Promise.all(uploadPromises);
                    // Sirf wahi results rakhenge jo successfully upload hue (null filter out)
                    attachments = results.filter(res => res !== null);
                    console.log(results);
                }

                // Ab backend ko simple JSON data bhej rahe hain (No FormData needed)
                const res = await axios.post(
                    `/api/message/${selectedChat._id}`,
                    {
                        content: newMessage,
                        attachments: attachments // Ye array backend save kar lega
                    },
                    { withCredentials: true }
                );
                data = res.data;
                setMessages(prev => {
                    const exists = prev.some(m => m._id === data._id);
                    if (exists) return prev;
                    return [...prev, data];
                });
            }

            setNewMessage("");
            setSelectedFiles([]);
            resetTextareaHeight();
        } catch (err) {
            console.log("FULL ERROR:", err);
            console.log("RESPONSE ERROR:", err.response);
            console.log("DATA:", err.response?.data);
            toast({ title: "Error sending message", status: "error", duration: 3000 });
        }
    };

    // ---------------- TYPING ----------------
    const LINE_HEIGHT = 24;
    const MAX_ROWS = 8;
    const typingHandler = (e) => {
        setNewMessage(e.target.value);

        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = "auto";
            const maxHeight = MAX_ROWS * LINE_HEIGHT;
            textarea.style.height = textarea.scrollHeight > maxHeight ? `${maxHeight}px` : `${textarea.scrollHeight}px`;
        }

        if (!typing && socket && selectedChat) {
            setTyping(true);
            if (!selectedChat) return;
            socket.emit("typing", selectedChat._id);
        }

        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            if (socket && selectedChat) {
                socket.emit("stop-typing", selectedChat._id);
            }
            setTyping(false);
        }, 2000);
    };

    const resetTextareaHeight = () => {
        const textarea = textareaRef.current;
        if (textarea) { textarea.style.height = `${LINE_HEIGHT}px`; textarea.style.overflowY = "hidden"; }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <>
            {selectedChat ? (
                <>
                    {/* HEADER */}
                    <Box fontSize={{ base: "28px", md: "30px" }} fontFamily="Work sans" pb={3} px={2} w="100%" display="flex" justifyContent="space-between" alignItems="center">
                        <Box display="flex" alignItems="center" gap={2}>
                            <IconButton display={{ base: "flex", md: "none" }} icon={<ArrowBackIcon />} onClick={() => setSelectedChat(null)} />
                            <Avatar
                                size="md" name={selectedChat.isGroupChat ? selectedChat.chatName : getSender(user, selectedChat.users)}
                                src={selectedChat.isGroupChat ? "" : getSenderFull(user, selectedChat.users)?.pic?.url}
                            />
                            <Text>{selectedChat.isGroupChat ? selectedChat.chatName : getSenderFull(user, selectedChat.users).name}</Text>
                        </Box>
                        <Box>{selectedChat.isGroupChat && <UpdateGroupChatModal fetchAgain={fetchAgain} setFetchAgain={setFetchAgain} fetchMessages={fetchMessages} />}</Box>
                    </Box>


                    {/* MESSAGES */}
                    <Box display="flex" flexDirection="column" justifyContent="flex-end" p={3} bg="#E8E8E8" w="100%" h="100%" borderRadius="lg" overflowY="auto">
                        {loading ? <Spinner size="xl" alignSelf="center" margin="auto" /> :
                            <ScrollableChat messages={messages} setMessages={setMessages} setEditMessage={setEditMessage} setNewMessage={setNewMessage} />}
                        {isTyping && <Text fontSize="sm" color="gray.500">Typing...</Text>}

                        {/* EDIT MESSAGE */}
                        {editMessage && (
                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                                <Text fontSize="sm" color="orange.500">Editing message...</Text>
                                <Button size="xs" onClick={() => { setEditMessage(null); setNewMessage(""); resetTextareaHeight(); }}>Cancel</Button>
                            </Box>
                        )}

                        {/* INPUT */}
                        <FormControl onKeyDown={handleKeyDown}>
                            {selectedFiles.length > 0 && (
                                // <Box display="flex" gap={2} mb={2} px={2}>
                                //     {selectedFiles.map((f, i) => (
                                //         <Text key={i} fontSize="xs" bg="gray.200" p={1} borderRadius="md">
                                //             {f.name.substring(0, 10)}...
                                //         </Text>
                                //     ))}
                                //     <Button size="xs" colorScheme="red" onClick={() => setSelectedFiles([])}>X</Button>
                                // </Box>
                                <FilePreviewUploader
                                    files={selectedFiles}
                                    setFiles={setSelectedFiles}
                                />
                            )}
                            <Box display="flex" overflowY="hidden" alignItems="flex-end" gap={2}>
                                {/* File Upload Hidden Input */}
                                <input
                                    type="file"
                                    multiple
                                    style={{ display: "none" }}
                                    id="file-upload"
                                    onChange={(e) => {
                                        const newFiles = Array.from(e.target.files).map(file => ({
                                            file,
                                            preview: URL.createObjectURL(file),
                                            progress: 0
                                        }));

                                        setSelectedFiles(prev => [...prev, ...newFiles]);
                                    }}
                                />
                                <label htmlFor="file-upload">
                                    <IconButton as="span" icon={<AttachmentIcon />} cursor="pointer" />
                                </label>
                                <Textarea ref={textareaRef} variant="filled" bg="#E0E0E0" placeholder="Enter a message" value={newMessage} onChange={typingHandler} resize="none"
                                    style={{ maxHeight: `${MAX_ROWS * LINE_HEIGHT}px`, overflowY: newMessage.split("\n").length > MAX_ROWS ? "auto" : "hidden", lineHeight: `${LINE_HEIGHT}px` }} />
                                <IconButton icon={<ArrowForwardIcon />} colorScheme={editMessage ? "yellow" : "teal"} aria-label="Send Message" onClick={sendMessage} isDisabled={!newMessage.trim() && selectedFiles.length === 0} />
                            </Box>
                        </FormControl>
                    </Box>
                </>
            ) : (
                <Box display="flex" alignItems="center" justifyContent="center" h="100%">
                    <Text fontSize="3xl" pb={3} fontFamily="Work sans">Select a chat to start messaging</Text>
                </Box>
            )}
        </>
    );
};