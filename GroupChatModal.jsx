import {
    Box,
    Button,
    FormControl,
    Input,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalFooter,
    ModalHeader,
    ModalOverlay,
    Spinner,
    Text,
    useDisclosure,
    useToast,
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { useChat } from "../../context/ChatContext";
import axios from "axios";
import { UserListItem } from "./UserListItem";
import { BadgeScroll } from "./BadgeScroll";

export const GroupChatModal = ({ children }) => {
    const { isOpen, onOpen, onClose } = useDisclosure();

    const [groupChatName, setGroupChatName] = useState("");
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [createLoading, setCreateLoading] = useState(false);


    const { chats, setChats } = useChat();
    const toast = useToast();

    // Debounce search (no multiple API calls)
    useEffect(() => {
        const delay = setTimeout(() => {
            if (search.trim()) {
                handleSearch(search);
            } else {
                setSearchResults([]);
            }
        }, 500);

        return () => clearTimeout(delay);
    }, [search]);

    // Search API
    const handleSearch = async (query) => {
        try {
            setLoading(true);

            const { data } = await axios.get(
                `/api/auth/users?search=${query}`,
                { withCredentials: true }
            );

            setSearchResults(data.users);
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
    };

    // Add user to group
    const handleGroup = (userToAdd) => {
        if (selectedUsers.find((u) => u._id === userToAdd._id)) {
            toast({
                title: "User already added",
                status: "warning",
                duration: 1500,
                isClosable: true,
                position: "top-left",
            });
            return;
        }

        setSelectedUsers([...selectedUsers, userToAdd]);
    };

    // Remove user
    const handleDelete = (userToDelete) => {
        setSelectedUsers(
            selectedUsers.filter((u) => u._id !== userToDelete._id)
        );
    };

    // Create Group Chat
    const handleSubmit = async () => {
        if (!groupChatName.trim()) {
            toast({
                title: "Invalid Chat Name",
                status: "error",
                duration: 1500,
                isClosable: true,
            });
            return;
        }

        if (!groupChatName || !selectedUsers.length > 0) {
            toast({
                title: "Please fill all the fields",
                status: "warning",
                duration: 1500,
                isClosable: true,
            });
            return;
        }

        if (selectedUsers.length < 2) {
            toast({
                title: "Minimum 2 users required",
                status: "error",
                duration: 1500,
                isClosable: true,
            });
            return;
        }

        try {
            setCreateLoading(true);
            const { data } = await axios.post("/api/chat/group",
                {
                    name: groupChatName,
                    users: JSON.stringify(selectedUsers.map((u) => u._id)), // extract IDs and convert into string '["u1","u2"]'
                },
                { withCredentials: true }
            );

            setChats([data, ...chats]);
            toast({
                title: "Group Chat Created",
                status: "success",
                duration: 2000,
                isClosable: true,
            });

            onClose();
            setSelectedUsers([]);
            setGroupChatName("");
            setSearch("");
            setSearchResults([]);
        } catch (error) {
            toast({
                title: "Failed to create group",
                status: "error",
                duration: 2000,
                isClosable: true,
            });
        } finally {
            setCreateLoading(false);
        }
    };



    return (
        <>
            <span onClick={onOpen}>{children}</span>

            <Modal isOpen={isOpen} onClose={onClose}>
                <ModalOverlay />
                <ModalContent>
                    <ModalHeader textAlign="center" fontSize="2xl">
                        Create Group Chat
                    </ModalHeader>
                    <ModalCloseButton />

                    <ModalBody>
                        <FormControl>
                            {/* Group Name */}
                            <Input
                                placeholder="Chat Name"
                                mb={3}
                                value={groupChatName}
                                onChange={(e) => setGroupChatName(e.target.value)}
                            />

                            {/* Search Users */}
                            <Input
                                placeholder="Add Users..."
                                mb={2}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </FormControl>

                        {/* Selected Users */}
                        <Box mb={2}>
                            <BadgeScroll
                                selectedUsers={selectedUsers}
                                handleDelete={handleDelete}
                            />
                        </Box>

                        {/* Search Results (No Flicker UX) */}
                        <Box position="relative">
                            {searchResults.slice(0, 4).map((user) => (
                                <UserListItem
                                    key={user._id}
                                    user={user}
                                    handleFunction={() => handleGroup(user)}
                                    isAdded={selectedUsers.some(u => u._id === user._id)}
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

                            {/* Empty state */}
                            {!loading && search && searchResults.length === 0 && (
                                <Text textAlign="center" mt={2}>
                                    No users found
                                </Text>
                            )}
                        </Box>
                    </ModalBody>

                    <ModalFooter>
                        {/* Create Chat Button */}
                        <Button
                            colorScheme="blue"
                            onClick={handleSubmit}
                            isLoading={createLoading}   // loading state for create
                            loadingText="Creating..."
                        >
                            Create Chat
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </>
    );
};