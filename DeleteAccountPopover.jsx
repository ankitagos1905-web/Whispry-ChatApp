import {
    Popover,
    PopoverTrigger,
    PopoverContent,
    PopoverArrow,
    PopoverBody,
    PopoverHeader,
    PopoverCloseButton,
    Button,
    HStack,
    Text,
    useToast
} from "@chakra-ui/react";
import axios from "axios";
import { useState } from "react";

const DeleteAccountPopover = ({ onDeleted }) => {
    const [loading, setLoading] = useState(false);
    const toast = useToast();

    const handleDelete = async () => {
        try {
            setLoading(true);

            const { data } = await axios.delete(
                "/api/auth/delete-account",
                { withCredentials: true }
            );

            if (data.success) {
                toast({
                    title: "Account Deleted",
                    description: data.message,
                    status: "success",
                    duration: 2000,
                    isClosable: true,
                });

                onDeleted && onDeleted(); // callback
            } else {
                toast({
                    title: "Error",
                    description: data.message,
                    status: "error",
                });
            }
        } catch (error) {
            toast({
                title: "Error",
                description:
                    error.response?.data?.message || "Something went wrong",
                status: "error",
            });
        } finally {
            setLoading(false);
        }

    };

    return (
        <Popover>

            <PopoverContent w="260px">
                <PopoverArrow />
                <PopoverCloseButton />

                <PopoverHeader fontWeight="bold" color="red.500">
                    Confirm Delete
                </PopoverHeader>

                <PopoverBody>
                    <Text fontSize="sm" mb={3}>
                        Permanently delete your account?
                    </Text>

                    <HStack justify="flex-end">
                        <Button size="sm" variant="ghost">
                            No
                        </Button>

                        <Button
                            size="sm"
                            colorScheme="red"
                            onClick={handleDelete}
                            isLoading={loading}
                        >
                            Yes
                        </Button>
                    </HStack>
                </PopoverBody>
            </PopoverContent>
        </Popover >

    );
};

export default DeleteAccountPopover;