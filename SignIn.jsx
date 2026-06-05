import { Box, Button, FormControl, FormLabel, Input, InputGroup, InputRightElement, useToast, VStack } from "@chakra-ui/react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useChat } from "../../context/ChatContext";

export const SignIn = () => {
    const [show1, setShow1] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const { setUser } = useChat();
    const navigate = useNavigate();
    const toast = useToast();

    const successToast = (message) => {
        toast({
            title: "Signin successful",
            description: message,
            status: "success",
            position: "top-right",
            duration: 2000,
            isClosable: true,
        })
    }

    const errorToast = (message) => {
        toast({
            title: "Signin failed",
            description: message,
            status: "error",
            position: "top-right",
            duration: 2000,
            isClosable: true,
        })
    }

    const handleSignIn = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            const { data } = await axios.post("api/auth/login", { email, password }, { withCredentials: true});

            if (data.success) {
                successToast(data.message);
                setUser(data.user); // Set the user in context
                navigate("/chat");
            } else {
                errorToast(data.message);
            }
        } catch (error) {
            errorToast(error.response?.data?.message || "An error occurred during signin.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <Box p={4} bg="white" borderRadius="lg" boxShadow="md" maxW="500px" mx="auto" mt="20px">
            <VStack spacing="12px" color="black">
                {/* Email Row */}
                <FormControl id="email" isRequired>
                    <FormLabel fontSize="xs" mb={1}>Email</FormLabel>
                    <Input
                        type="email"
                        placeholder="Enter email"
                        autoComplete="new-password"
                        disabled={loading}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </FormControl>

                {/* Row Passwords */}

                <FormControl isRequired>
                    <FormLabel fontSize="xs" mb={1}>Password</FormLabel>
                    <InputGroup size="md">
                        <Input
                            type={show1 ? "text" : "password"}
                            placeholder="Password"
                            autoComplete="new-password"
                            disabled={loading}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <InputRightElement width="3rem">
                            <Button h="1.5rem" size="xs" variant="ghost" onClick={() => setShow1(!show1)}>
                                {show1 ? "Hide" : "Show"}
                            </Button>
                        </InputRightElement>
                    </InputGroup>
                </FormControl>

                <Button
                    colorScheme="blue"
                    width="100%"
                    size="md"
                    isLoading={loading}
                    mt={2}
                    onClick={handleSignIn}
                >
                    Sign In
                </Button>
                {/* <Button
                    colorScheme="red"
                    width="100%"
                    size="md"
                    isLoading={loading}
                    mt={2}
                    onClick={() => console.log("Submit Clicked")}
                >
                    Try as guest
                </Button> */}
            </VStack>
        </Box>
    );
}