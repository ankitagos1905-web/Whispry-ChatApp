import { BellIcon, ChevronDownIcon, SearchIcon } from "@chakra-ui/icons"
import { Avatar, Box, Button, Drawer, DrawerBody, DrawerCloseButton, DrawerContent, DrawerHeader, DrawerOverlay, Input, Menu, MenuButton, MenuItem, MenuList, Modal, ModalBody, ModalContent, ModalOverlay, Spinner, Text, Tooltip, useDisclosure, useToast } from "@chakra-ui/react"
import { useChat } from "../../context/ChatContext"
import { Profile } from "../miscellaneous/Profile";
import { useLogout } from "../../hooks/useLogout";
import { useState } from "react";
import axios from "axios";
import { ChatLoading } from "../miscellaneous/ChatLoading";
import { UserListItem } from "../miscellaneous/UserListItem";
import { useEffect } from "react";



export const SideDrawer = () => {
    const { isOpen, onOpen, onClose } = useDisclosure();
    const { isOpen: isDrawerOpen, onOpen: onDrawerOpen, onClose: onDrawerClose } = useDisclosure();
    const [search, setSearch] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingChat, setLoadingChat] = useState(false);
    const { user, setUser, setSelectedChat, chats, setChats, notifications, setNotifications } = useChat();
    const logout = useLogout();
    const toast = useToast();

    const handleSearch = async () => {
        if (!search.trim()) {
            toast({
                title: "Please enter a search query",
                status: "warning",
                duration: 1500,
                isClosable: true,
                position: "top-left",
            });
            setSearch("");
            return;
        }

        try {
            setLoading(true);
            const response = await axios.get(`/api/auth/users?search=${search}`, { withCredentials: true });
            setSearchResults(response.data.users);
        } catch (error) {
            toast({
                title: "Error occurred while searching",
                status: "error",
                duration: 1500,
                isClosable: true,
                position: "top-left",
            });
        } finally {
            setLoading(false);
        }
    }

    const accessChat = async (userId) => {
        try {
            setLoadingChat(true);
            const { data } = await axios.post("/api/chat", { userId }, { withCredentials: true });
            // If the chat doesn't exist in the current list, add it
            if (!chats.find((chat) => chat._id === data._id)) {
                setChats([data, ...chats]);
            }
            setSelectedChat(data);
            onDrawerClose(); // Close the drawer after accessing/creating chat
        } catch (error) {
            toast({
                title: "Error occurred while accessing chat",
                status: "error",
                duration: 1500,
                isClosable: true,
                position: "top-right",
            })
        } finally {
            setLoadingChat(false);
        }
    }

    useEffect(() => {
        console.log("notifications updated:", notifications);
    }, [notifications]);


    return (
        <>
            <Box display="flex" justifyContent="space-between" alignItems="center" bg="white" w="100%" p="5px 10px 5px 10px" borderWidth="5px">
                <Tooltip label="Search users to chat" hasArrow placement="bottom-end">
                    <Button variant="ghost" onClick={onDrawerOpen}>
                        <SearchIcon />
                        <Text d={{ base: "none", md: "flex" }} px={4}>
                            Search User
                        </Text>
                    </Button>
                </Tooltip>

                <Text fontSize="2xl" fontFamily="Work sans">
                    Whispry
                </Text>
                <div>
                    <Menu>
                        <MenuButton p={1} position="relative">
                            <BellIcon fontSize="2xl" />

                            {notifications.length > 0 && (
                                <Box
                                    position="absolute"
                                    top="0"
                                    right="0"
                                    bg="red.500"
                                    color="white"
                                    borderRadius="full"
                                    px={2}
                                    fontSize="xs"
                                >
                                    {notifications.length}
                                </Box>
                            )}
                        </MenuButton>

                        <MenuList>
                            {!notifications.length && <MenuItem>No new messages</MenuItem>}

                            {notifications.map((notif) => (
                                <MenuItem
                                    key={notif._id}
                                    onClick={() => {
                                        setSelectedChat(chats.find(c => c._id === notif.chat._id));

                                        setNotifications(prev =>
                                            prev.filter(n => n._id !== notif._id)
                                        );
                                    }}
                                >
                                    <Text fontSize="sm">
                                        New message from{" "}
                                        {!notif.chat.isGroupChat
                                            ? notif.sender.name
                                            : notif.chat.chatName}
                                    </Text>
                                </MenuItem>
                            ))}
                        </MenuList>
                    </Menu>
                    <Menu>
                        <MenuButton as={Button} bg="white" rightIcon={<ChevronDownIcon />}>
                            <Avatar size="sm" name={user.name} src={user.pic?.url} />
                        </MenuButton>

                        <MenuList>
                            <MenuItem onClick={onOpen}>My Profile</MenuItem>
                            <MenuItem onClick={logout}>Logout</MenuItem>
                        </MenuList>
                    </Menu>
                </div>
            </Box >

            {/* Profile Modal */}
            <Modal isOpen={isOpen} onClose={onClose} size="md" isCentered>
                <ModalOverlay />
                <ModalContent borderRadius="xl">
                    <ModalBody p={6}>
                        <Profile user={user} onClose={onClose} setUser={setUser} />
                    </ModalBody>
                </ModalContent>
            </Modal>

            {/* Search Drawer */}
            <Drawer placement="left" onClose={onDrawerClose} isOpen={isDrawerOpen}>
                <DrawerOverlay />
                <DrawerContent>
                    <DrawerCloseButton />  {/* ❌ yeh auto top-right pe aata hai */}

                    <DrawerHeader borderBottomWidth="1px"> Search Users </DrawerHeader>

                    <DrawerBody>
                        <Box display="flex" pb={2}>
                            <Input
                                placeholder="Search by name or email"
                                mr={2}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                            <Button onClick={handleSearch}>Go</Button>
                        </Box>

                        {/* Search results will be rendered here */}
                        {loading ? (
                            <ChatLoading />
                        ) : (
                            <Box>
                                {searchResults.length > 0 ? (
                                    searchResults.map((user) => (
                                        <UserListItem
                                            key={user._id}
                                            user={user}
                                            handleFunction={() => accessChat(user._id)}
                                        />
                                    ))
                                ) : (
                                    <Box
                                        p={4} color="gray.500"
                                        textAlign="center"
                                        borderWidth="1px"
                                        borderColor="gray.300"
                                        borderRadius="md"
                                        mt={4}
                                    >
                                        No users found.
                                    </Box>
                                )}
                            </Box>
                        )}
                        {loadingChat && <Spinner ml="auto" display="flex" />}
                    </DrawerBody>

                </DrawerContent>
            </Drawer>
        </>
    )
}
