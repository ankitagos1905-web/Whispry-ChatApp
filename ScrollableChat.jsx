import { useEffect, useRef, useState } from "react";
import { useChat } from "../../context/ChatContext";
import { isLastMessage, isSameUser, isSameSenderMargin } from "../../Config/chatLogic";
import { Avatar, Box, Icon, IconButton, Image, Link, Menu, MenuButton, MenuItem, MenuList, Tooltip, } from "@chakra-ui/react";
import { ChevronDownIcon } from "@chakra-ui/icons";
import { IoCheckmark, IoCheckmarkDone } from "react-icons/io5";
import { FaFileAlt, FaUserSlash } from "react-icons/fa";
import { DeleteConfirm } from "./DeleteConfirm";
import axios from "axios";
import { MediaViewer } from "../ChatPageComponents/MediaViewer";


export const ScrollableChat = ({ messages, setMessages, setEditMessage, setNewMessage }) => {
    const [deleteId, setDeleteId] = useState(null);
    const [viewerOpen, setViewerOpen] = useState(false);
    const [viewerFiles, setViewerFiles] = useState([]);
    const [viewerIndex, setViewerIndex] = useState(0);
    const bottomRef = useRef();
    const { user } = useChat();

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleDelete = async (messageId) => {
        try {
            await axios.delete(`/api/message/remove/${messageId}`, { withCredentials: true });
            setMessages(prev => prev.filter(m => m._id !== messageId));
            setDeleteId(null);
        } catch (error) { console.log(error); }
    };

    const handleDeleteAttachment = async (messageId, public_id) => {
        try {
            const { data } = await axios.put(
                `/api/message/remove-attachment/${messageId}`,
                { public_id },
                { withCredentials: true }
            );

            if (data.deleted) {
                // message deleted
                setMessages(prev => prev.filter(m => m._id !== data.messageId));
            } else {
                // message updated
                setMessages(prev =>
                    prev.map(m => m._id === messageId ? data : m)
                );
            }

        } catch (err) {
            console.log("DELETE ATTACHMENT ERROR:", err);
            console.log("RESPONSE:", err.response?.data);
        }

    };


    const handleEdit = (mess) => {
        setEditMessage(mess);
        setNewMessage(mess.content);
    };


    return (
        <div
            className="messages hide-scroll"
            style={{
                display: "flex",
                flexDirection: "column",
                overflowY: "auto",
                scrollbarWidth: "none",
            }}
        >
            {messages && messages.map((mess, idx) => {
                const totalMembers = mess.chat?.users?.length || 1;
                const readByOthersCount = mess.readBy?.filter(
                    u => u._id.toString() !== user._id.toString()
                ).length;

                return (
                    <div
                        style={{
                            display: "flex",
                            justifyContent: mess.sender?._id === user._id ? "flex-end" : "flex-start",
                            marginBottom: "4px",
                            alignItems: "flex-end", // Bottom align taaki avatar ke sath base mile
                        }}
                        key={mess._id}
                    >
                        {/* LEFT SIDE (Receiver Avatar) */}
                        {mess.sender?._id !== user._id && (
                            <div style={{ width: "33px", marginRight: "8px", display: "flex", justifyContent: "center" }}>
                                {(isSameUser(messages, mess, idx, user._id) || isLastMessage(messages, idx, user._id)) && (
                                    <Tooltip label={mess.sender?.name || "Deleted User"} placement="bottom-start" hasArrow>
                                        {mess.sender?.isDeleted ? (
                                            <Avatar
                                                size="sm"
                                                name="Deleted User"
                                                icon={<FaUserSlash />}
                                                bg="gray.400"
                                            />
                                        ) : (
                                            <Avatar
                                                size="sm"
                                                name={mess.sender?.name}
                                                src={mess.sender?.pic?.url || undefined}
                                            />
                                        )}
                                    </Tooltip>
                                )}
                            </div>
                        )}

                        {/* MESSAGE BUBBLE CONTAINER */}
                        <div style={{ position: "relative", maxWidth: "75%", display: "flex", flexDirection: "column", alignItems: mess.sender?._id === user._id ? "flex-end" : "flex-start" }}>
                            <div style={{ display: "flex", alignItems: "center", width: "100%", justifyContent: mess.sender?._id === user._id ? "flex-end" : "flex-start" }}>
                                <span
                                    style={{
                                        backgroundColor: mess.sender?._id === user._id ? "#BEE3F8" : "#B9F5D0",
                                        borderRadius: mess.sender?._id === user._id ? "15px 15px 0px 15px" : "15px 15px 15px 0px",
                                        padding: "6px 12px",
                                        display: "inline-block",
                                        whiteSpace: "pre-wrap",
                                    }}
                                >
                                    {/* 1. FILES/ATTACHMENTS SECTION (ADD THIS HERE) */}
                                    {mess.attachments && mess.attachments.length > 0 && (
                                        <Box mb={mess.content ? 2 : 0} display="flex" flexDirection="column" gap={2}>
                                            {mess.attachments.map((file, i) => {

                                                const isImage = /\.(jpg|jpeg|png|webp|gif)$/i.test(file.url);
                                                const isVideo = /\.(mp4|webm|ogg)$/i.test(file.url);

                                                return (
                                                    <Box key={i} position="relative" borderRadius="md" overflow="hidden">

                                                        {/* IMAGE */}
                                                        {isImage && (
                                                            <Image
                                                                src={file.url}
                                                                maxH="200px"
                                                                borderRadius="md"
                                                                cursor="pointer"
                                                                onClick={() => {
                                                                    setViewerFiles(mess.attachments);
                                                                    setViewerIndex(i);
                                                                    setViewerOpen(true);
                                                                }}
                                                            />
                                                        )}

                                                        {/* VIDEO */}
                                                        {isVideo && (
                                                            <video
                                                                src={file.url}
                                                                controls
                                                                style={{ maxHeight: "200px", borderRadius: "8px" }}
                                                                onClick={() => {
                                                                    setViewerFiles(mess.attachments);
                                                                    setViewerIndex(i);
                                                                    setViewerOpen(true);
                                                                }}
                                                            />
                                                        )}

                                                        {/* DOCUMENT */}
                                                        {!isImage && !isVideo && (
                                                            <Link href={file.url} isExternal color="blue.700">
                                                                View File
                                                            </Link>
                                                        )}

                                                        {/* DELETE BUTTON */}
                                                        {mess.sender?._id === user._id && (
                                                            <IconButton
                                                                size="xs"
                                                                colorScheme="red"
                                                                position="absolute"
                                                                top="5px"
                                                                right="5px"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDeleteAttachment(mess._id, file.public_id);
                                                                }}
                                                            >
                                                                <span>X</span>
                                                            </IconButton>
                                                        )}
                                                    </Box>
                                                );
                                            })}
                                        </Box>
                                    )}


                                    {/* 2. TEXT CONTENT & DOUBLE TICK */}
                                    <div style={{ display: "flex", alignItems: "flex-end", gap: "6px" }}>
                                        {mess.content && <span>{mess.content}</span>}

                                        <div style={{ display: "flex", alignItems: "center", fontSize: "10px", color: "gray", paddingBottom: "2px" }}>
                                            {mess.isEdited && <span style={{ fontStyle: "italic", marginRight: "4px" }}>edited</span>}

                                            {/* --- TICKS LOGIC --- */}
                                            {mess.sender?._id === user._id && (
                                                <Box as="span" ml={1}>
                                                    {readByOthersCount > 0 ? (
                                                        // Blue Double Tick (Seen)
                                                        <Icon as={IoCheckmarkDone} color="#4FC3F7" w={4} h={4} />
                                                    ) : (
                                                        // Grey Single Tick (Sent)
                                                        <Icon as={IoCheckmark} color="gray.400" w={4} h={4} />
                                                    )}
                                                </Box>
                                            )}
                                        </div>
                                    </div>
                                </span>

                                {/* DELETE/EDIT MENU */}
                                {mess.sender?._id === user._id && (
                                    <Menu isLazy>
                                        <MenuButton
                                            as={IconButton}
                                            icon={<ChevronDownIcon />}
                                            size="xs"
                                            variant="ghost"
                                            ml={1}
                                            _hover={{ bg: "transparent" }}
                                        />
                                        <MenuList minW="100px">
                                            <MenuItem onClick={() => handleEdit(mess)}>Edit</MenuItem>
                                            <MenuItem color="red.500" onClick={() => setDeleteId(mess._id)}>Delete</MenuItem>
                                        </MenuList>
                                    </Menu>
                                )}
                            </div>

                            {/* Delete Confirm Overlay */}
                            {deleteId === mess._id && (
                                <Box position="absolute" top="-45px" right="0" zIndex="100">
                                    <DeleteConfirm onConfirm={() => handleDelete(mess._id)} onCancel={() => setDeleteId(null)} />
                                </Box>
                            )}
                        </div>
                    </div>
                )
            })}
            {viewerOpen && (
                <MediaViewer
                    files={viewerFiles}
                    initialIndex={viewerIndex}
                    onClose={() => setViewerOpen(false)}
                />
            )}


            <div ref={bottomRef} />
        </div>
    );
};