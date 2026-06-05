import { useEffect, useState } from "react";
import { useChat } from "../../context/ChatContext";
import { Avatar, Box, Button, Flex, FormControl, IconButton, Input, Modal, ModalBody, ModalCloseButton, ModalContent, ModalFooter, ModalHeader, ModalOverlay, Spinner, Text, useDisclosure, useToast } from "@chakra-ui/react";
import { ArrowBackIcon, ViewIcon } from "@chakra-ui/icons";
import { BadgeScroll } from "./BadgeScroll";
import axios from "axios";
import { UserListItem } from "./UserListItem";

export const UpdateGroupChatModal = ({ fetchAgain, setFetchAgain, fetchMessages }) => {
    const { isOpen, onOpen, onClose } = useDisclosure();
    const [groupChatName, setGroupChatName] = useState("");
    const [selectedUsers, setSelectedUsers] = useState([]);  // To hold the selected users for the group chat
    const [search, setSearch] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [renameLoading, setRenameLoading] = useState(false);
    const [addingUserId, setAddingUserId] = useState(null);
    const [removingUserId, setRemovingUserId] = useState(null);
    const [showAdminModal, setShowAdminModal] = useState(false);
    const [newAdminId, setNewAdminId] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);

    const { user, selectedChat, setSelectedChat } = useChat();
    const toast = useToast();

    useEffect(() => {
        setSelectedUsers(selectedChat.users);
    }, [selectedChat]);

    useEffect(() => {
        const delayDebounce = setTimeout(() => {
            if (search.trim()) {
                setSearchResults([]);
                handleSearch(search);
            } else {
                setSearchResults([]);
            }
        }, 300);

        return () => clearTimeout(delayDebounce);
    }, [search]);

    const handleAddUser = async (userToAdd) => {
        if (selectedUsers.find((u) => u._id === userToAdd._id)) {
            toast({
                title: `${userToAdd?.name} already added`,
                status: "warning",
                duration: 3000,
                isClosable: true,
                position: "top-left",
            });
            return;
        }

        if (selectedChat.groupAdmin._id !== user._id) {
            toast({
                title: "Only admin can add user",
                status: "warning",
                duration: 3000,
                isClosable: true,
                position: "top-left",
            });
            return;
        }
        setSelectedUsers([...selectedUsers, userToAdd]);

        try {
            setAddingUserId(userToAdd._id);
            const { data } = await axios.put(`/api/chat/addtogroup/${selectedChat._id}/${userToAdd._id}`, { withCredentials: true });
            console.log("Added group user: ", data);
            setSelectedChat(data);
            toast({
                title: "Success",
                description: `${userToAdd?.name} Added`,
                status: "success",
                duration: 3000,
                isClosable: true,
                position: "top-left",
            });
            setFetchAgain(!fetchAgain)
        } catch (error) {
            toast({
                title: "Error occured!",
                description: error.response?.data.message || "Error during add users",
                status: "warning",
                duration: 3000,
                isClosable: true,
                position: "top-left",
            });
        } finally {
            setAddingUserId(null)
        }
    }

    const handleRename = async () => {
        if (!groupChatName.trim()) return;
        try {
            setRenameLoading(true);
            const { data } = await axios.put(`/api/chat/rename/${selectedChat._id}`, {
                newName: groupChatName
            }, { withCredentials: true });
            console.log("renamed Chat ", data)
            setSelectedChat(data);
            setFetchAgain(!fetchAgain);
            toast({
                title: "Chat Renamed!",
                status: "success",
                duration: 3000,
                isClosable: true,
                position: "top-left"
            });
        } catch (error) {
            toast({
                title: "Error Occurred!",
                description: error.response?.data.message || "Failed to rename the chat",
                status: "error",
                duration: 3000,
                isClosable: true,
                position: "top-left"

            });
        } finally {
            setRenameLoading(false);
            setGroupChatName("");
        }
    }

    // Search API
    const handleSearch = async (query) => {
        try {
            setLoading(true);

            const { data } = await axios.get(
                `/api/auth/users?search=${query}`,
                { withCredentials: true }
            );
            console.log("search user: ", data)
            setSearchResults(data.users);
        } catch (error) {
            toast({
                title: "Error occurred while searching",
                description: error.response?.data.message,
                status: "error",
                duration: 3000,
                isClosable: true,
                position: "top-left",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveUser = async (userToRemove) => {
        if (selectedChat.groupAdmin._id !== user._id) {
            toast({
                title: "Only admin can remove users",
                status: "warning",
                duration: 2500,
                isClosable: true,
                position: "top-left"
            });
            return;
        }

        try {
            setRemovingUserId(userToRemove._id);

            const { data } = await axios.put(
                `/api/chat/removefromgroup/${selectedChat._id}/${userToRemove._id}`,
                {},
                { withCredentials: true }
            );

            setSelectedChat(data);
            setSelectedUsers(data.users);
            fetchMessages();
            setFetchAgain(!fetchAgain);

            toast({
                title: `${userToRemove?.name} removed`,
                status: "success",
                duration: 3000,
                isClosable: true,
                position: "top-left"
            });
        } catch (error) {
            toast({
                title: "Error removing user",
                description: error.response?.data.message,
                status: "error",
                duration: 3000,
                isClosable: true,
                position: "top-left"
            });
        }
        finally {
            setRemovingUserId(null);
        }
    };

    const handleLeaveGroup = () => {
        setNewAdminId(null);
        if (selectedChat.groupAdmin._id === user._id) {
            setShowAdminModal(true);
        } else {
            leaveGroupApi();
        }
    };

    // delete group
    const handleDeleteGroup = async () => {
        try {
            setDeleteLoading(true);

            await axios.delete(
                `/api/chat/deletegroup/${selectedChat._id}`,
                { withCredentials: true }
            );

            setSelectedChat(null);
            setFetchAgain(!fetchAgain);

            toast({
                title: "Group deleted",
                status: "success",
                duration: 3000,
                isClosable: true,
            });

        } catch (error) {
            toast({
                title: "Error deleting group",
                description: error.response?.data.message,
                status: "error",
            });
        } finally {
            setDeleteLoading(false);
        }
    };

    const leaveGroupApi = async () => {
        try {
            const { data } = await axios.put(
                `/api/chat/leavegroup/${selectedChat._id}`,
                { newAdminId },
                { withCredentials: true }
            );

            // Handle group deleted case
            if (data?.message?.includes("Group deleted")) {
                setSelectedChat(null);
                onClose();
                setFetchAgain(!fetchAgain);

                toast({
                    title: "Group deleted",
                    description: data.message,
                    status: "info",
                    duration: 5000,
                    isClosable: true,
                    position: "top-left"
                });

                return;
            }

            setSelectedChat(null); // exit chat
            onClose();
            setFetchAgain(!fetchAgain);

            toast({
                title: "You left the group",
                status: "success",
                duration: 3000,
                isClosable: true,
                position: "top-left"
            });
        } catch (error) {
            toast({
                title: "Error leaving group",
                status: "error",
                duration: 3000,
                isClosable: true,
                position: "top-left"
            });
        }
    };


    return (
        <>
            <IconButton display={{ base: "flex" }} icon={<ViewIcon />} onClick={onOpen} />

            <Modal isOpen={isOpen} onClose={onClose} isCentered>
                {/* Modal content goes here */}
                <ModalOverlay />
                <ModalContent>
                    {/* Modal header, body, and footer go here */}
                    <ModalHeader fontSize="35px" display="flex" justifyContent="center">
                        {selectedChat.chatName}
                        <ModalCloseButton position="absolute" right="8px" top="8px" />
                    </ModalHeader>
                    <ModalBody>
                        {/* Modal body content goes here */}
                        <Box>
                            {/* Selected users badges */}
                            <BadgeScroll
                                selectedUsers={selectedUsers}
                                handleDelete={(u) => handleRemoveUser(u)}
                                removingUserId={removingUserId}
                            />
                        </Box>
                        <FormControl display="flex">
                            <Input
                                placeholder="Rename your group chat"
                                mb={3}
                                value={groupChatName}
                                onChange={(e) => setGroupChatName(e.target.value)}
                            />
                            <Button ml={1} onClick={handleRename} isLoading={renameLoading}>
                                Update
                            </Button>
                        </FormControl>

                        <FormControl display="flex">
                            <Input
                                placeholder="Search user to Add ..."
                                mb={1}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </FormControl>

                        <Box
                            position="relative"
                            maxH="200px"
                            minH="200px"
                            overflowY="auto"
                            border="1px solid #eee"
                            borderRadius="md"
                            p={1}
                        >
                            {searchResults.slice(0, 4).map((us) => (
                                <UserListItem
                                    key={us._id}
                                    user={us}
                                    handleFunction={() => handleAddUser(us)}
                                    isAdded={selectedUsers.some(u => u._id === us._id)}
                                    loading={addingUserId === us._id}
                                />
                            ))}

                            {/* Small loader (no flicker) */}
                            {loading && (
                                <Spinner
                                    size="sm"
                                    position="absolute"
                                    top="5px"
                                    right="5px"
                                />
                            )}

                            {/* Empty state centered */}
                            {!loading && search && searchResults.length === 0 && (
                                <Text textAlign="center" mt={4}>
                                    No users found
                                </Text>
                            )}
                        </Box>
                    </ModalBody>

                    <ModalFooter display="flex" justifyContent="space-between">
                        {/* Delete Group Button */}
                        <Button
                            colorScheme="red"
                            onClick={handleDeleteGroup}
                            isLoading={deleteLoading}   // loading state for delete
                            loadingText="Deleting..."
                        >
                            Delete Group
                        </Button>

                        {/* Leave Group */}
                        <Button colorScheme="red" onClick={handleLeaveGroup}>Leave Group</Button>

                    </ModalFooter>
                </ModalContent>
            </Modal>

            <Modal isOpen={showAdminModal} onClose={() => setShowAdminModal(false)} isCentered>
                <ModalOverlay />
                <ModalContent>
                    <ModalHeader>Select New Admin</ModalHeader>
                    <ModalCloseButton />

                    <ModalBody maxH="400px" overflowY="auto">
                        {selectedUsers
                            .filter((u) => u._id !== user._id)
                            .map((u) => (
                                <Flex
                                    key={u._id}
                                    p={2}
                                    mb={2}
                                    align="center"
                                    borderWidth="1px"
                                    borderRadius="md"
                                    cursor="pointer"
                                    bg={newAdminId === u._id ? "blue.100" : "white"}
                                    _hover={{ bg: "gray.100" }}
                                    onClick={() => setNewAdminId(u._id)}
                                >
                                    {/* Avatar */}
                                    <Avatar
                                        size="sm"
                                        name={u.name}
                                        src={u.pic?.url}
                                        mr={3}
                                    />

                                    {/* User Info */}
                                    <Box>
                                        <Text fontWeight="bold">{u.name}</Text>
                                        <Text fontSize="sm" color="gray.500">
                                            {u.email}
                                        </Text>
                                    </Box>
                                </Flex>
                            ))}
                    </ModalBody>

                    <ModalFooter>
                        <Button mr={3} onClick={() => setShowAdminModal(false)}>
                            Cancel
                        </Button>
                        <Button
                            colorScheme="red"
                            onClick={leaveGroupApi}
                            isDisabled={!newAdminId}
                        >
                            Make Admin & Leave
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </>
    )
}