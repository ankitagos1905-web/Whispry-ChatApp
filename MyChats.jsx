import { Box, Button, Stack, Text, } from "@chakra-ui/react";
import { useChat } from "../../context/ChatContext";
import axios from "axios";
import { useEffect } from "react";
import { AddIcon } from "@chakra-ui/icons";
import { ChatLoading } from "../miscellaneous/ChatLoading";
import { getSenderFull } from "../../Config/chatLogic";
import { GroupChatModal } from "../miscellaneous/GroupChatModal";
import { useState } from "react";

export const MyChats = ({ fetchAgain }) => {
    const { user, selectedChat, setSelectedChat, chats, setChats } = useChat();
    const [loading, setLoading] = useState(false);

    const fetchChats = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get("/api/chat", { withCredentials: true });
            setChats(data);
        } catch (error) {
            console.error("Error fetching chats", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchChats();
    }, [fetchAgain]);
    return (
        <Box
            display={{ base: selectedChat ? "none" : "flex", md: "flex" }}
            flexDirection="column"
            alignItems="center" p={3}
            bg="white"
            w={{ base: "100%", md: "30%" }}
            h="100%"
            borderRadius="lg"
            borderWidth="1px"
        >
            <Box
                pb={3}
                px={3}
                fontSize={{ base: "28px", md: "30px" }}
                fontFamily="Work sans"
                display="flex"
                w="100%"
                justifyContent="space-between"
                alignItems="center"
            >
                <Text fontSize="xl" fontWeight="bold">
                    My Chats
                </Text>

                <GroupChatModal>
                    <Button
                        display="flex"
                        fontSize={{ base: "17px", md: "10px", lg: "17px" }}
                        rightIcon={<AddIcon />}
                        onClick={() => { }}
                    >
                        New Group Chat
                    </Button>
                </GroupChatModal>
            </Box>

            {/* List of chats */}
            <Box
                display="flex"
                flexDirection="column"
                p={3}
                bg="#F8F8F8"
                w="100%"
                h="100%"
                flex="1"
                borderRadius="lg"
                _hover={{ bg: "gray.100", cursor: "pointer" }}
                overflowY="hidden"
            >
                {/* Map through chats and display each chat */}
                {loading ? (
                    <ChatLoading />
                ) : chats && chats.length > 0 ? (
                    <Stack flex="1" overflowY="auto" spacing={2} className="hide-scroll">
                        {chats.map((chat) => (
                            <Box
                                key={chat._id}
                                onClick={() => setSelectedChat(chat)}
                                bg={selectedChat?._id === chat._id ? "#38B2AC" : "#E8E8E8"}
                                color={selectedChat?._id === chat._id ? "white" : "black"}
                                px={3} py={2}
                                borderRadius="lg"
                            >
                                <Text>
                                    {!chat.isGroupChat
                                        ? getSenderFull(user, chat.users).name
                                        : (chat.chatName)}
                                </Text>
                            </Box>
                        ))}
                    </Stack>
                ) : (
                    /* 4. Agar loading nahi hai aur chats empty hain toh empty message dikhayein */
                    <Box
                        display="flex"
                        h="100%"
                        alignItems="center"
                        justifyContent="center"
                        textAlign="center"
                    >
                        <Text fontSize="sm" color="gray.500">
                            No chats available. <br /> Search a user to start chatting!
                        </Text>
                    </Box>
                )}

            </Box>
        </Box>
    );
}