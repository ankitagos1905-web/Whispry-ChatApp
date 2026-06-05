import {
    Avatar,
    Box,
    Button,
    FormControl,
    FormLabel,
    Input,
    InputGroup,
    InputRightElement,
    VStack,
    HStack,
    IconButton,
    Icon,
    useToast,
} from "@chakra-ui/react";
import { useState, useRef } from "react";
import { AddIcon, CheckIcon, SmallCloseIcon } from "@chakra-ui/icons";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useChat } from "../../context/ChatContext";
import { useEffect } from "react";
import { uploadProfileImage } from "../../Config/uploadToCloudinary";


export const SignUp = () => {
    const [show1, setShow1] = useState(false);
    const [show2, setShow2] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [pic, setPic] = useState("");  // preview
    const [picFile, setPicFile] = useState(null); // actual file
    const [loading, setLoading] = useState(false);

    // otp varification states (for future use)
    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [emailVerified, setEmailVerified] = useState(false);
    const [sendingOtp, setSendingOtp] = useState(false);
    const [timer, setTimer] = useState(0);

    const fileInputRef = useRef(null);
    const { setUser } = useChat();
    const navigate = useNavigate();
    const toast = useToast();

    const emailFormat = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            errorToast("Please enter a valid email address");
            return;
        }
    }

    const postDetails = (file) => {
        if (file) {
            setPic(URL.createObjectURL(file));
            setPicFile(file); // actual file
        }
    };

    const removeImage = (e) => {
        e.stopPropagation();
        setPic("");
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const successToast = (message) => {
        toast({
            title: "Success",
            description: message,
            status: "success",
            position: "top-right",
            duration: 2000,
            isClosable: true,
        })
    }

    const errorToast = (message) => {
        toast({
            title: "Failed",
            description: message,
            status: "error",
            position: "top-right",
            duration: 2000,
            isClosable: true,
        })
    }

    const handleSignUp = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            emailFormat(email);

            let uploadedImage = null;
            if (picFile) {
                uploadedImage = await uploadProfileImage(picFile, email);
            }

            const userdata = {
                name,
                email,
                password,
                confirmPassword,
                ...(uploadedImage && {
                    pic: {
                        url: uploadedImage.url, 
                        public_id: uploadedImage.public_id
                    }
                })
            };

            const { data } = await axios.post(
                "api/auth/register", userdata, { withCredentials: true }
            );

            if (data.success) {
                successToast(data.message);
                setUser(data.user); // Set the user in context
                navigate("/chat");
            } else {
                errorToast(data.message);
            }
        } catch (error) {
            errorToast(error.response?.data?.message || "An error occurred during signup.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        let interval;
        if (timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [timer]);

    const handleSendOTP = async () => {
        if (!email) {
            toast({ title: "Enter email first", status: "warning" });
            return;
        }

        try {
            setSendingOtp(true);
            emailFormat(email);

            const { data } = await axios.post("/api/otp/send-otp", { email }, { withCredentials: true });

            if (data.success) {
                setOtpSent(true);
                setTimer(30); // Set timer for 30 seconds
                toast({
                    title: "OTP Sent",
                    description: data.message,
                    status: "success",
                    position: "top-right",
                    duration: 2000,
                    isClosable: true,
                });
            } else {
                toast({
                    title: "Failed to send OTP",
                    description: data.message,
                    status: "error",
                    position: "top-right",
                    duration: 2000,
                    isClosable: true,
                });
            }

        } catch (error) {
            toast({
                title: "Failed to send OTP",
                description: error.response?.data?.message || "An error occurred while sending OTP.",
                status: "error",
                position: "top-right",
                duration: 2000,
                isClosable: true,
            });
            console.error("Send OTP Error:", error);
        } finally {
            setSendingOtp(false);
        }
    }

    const handleVerifyOTP = async () => {
        try {
            const { data } = await axios.post("/api/otp/verify-otp", { email, otp }, { withCredentials: true });
            if (data.success) {
                setEmailVerified(true);
                toast({
                    title: "OTP Verified",
                    description: data.message,
                    status: "success",
                    position: "top-right",
                    duration: 2000,
                    isClosable: true,
                });
            } else {
                toast({
                    title: "Failed to verify OTP",
                    description: data.message,
                    status: "error",
                    position: "top-right",
                    duration: 2000,
                    isClosable: true,
                });
            }
        } catch (error) {
            toast({
                title: "Failed to verify OTP",
                description: error.response?.data?.message || "An error occurred while verifying OTP.",
                status: "error",
                position: "top-right",
                duration: 2000,
                isClosable: true,
            });
            console.error("Verify OTP Error:", error);
        }
    }



    return (
        <Box p={4} bg="white" borderRadius="lg" boxShadow="md" maxW="500px" mx="auto" mt="20px">
            <VStack spacing="12px" color="black">

                {/* Row 1: Name and Profile Pic (No Scroll Layout) */}
                <HStack width="100%" spacing={4} align="flex-end">
                    <FormControl id="name" isRequired>
                        <FormLabel fontSize="xs" mb={1}>Name</FormLabel>
                        <Input
                            placeholder="Enter name"
                            autoComplete="off"
                            isDisabled={loading}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </FormControl>

                    {/* Hamesha dikhne wala Profile Circle */}
                    <Box position="relative">
                        <FormLabel fontSize="xs" mb={1}>Profile</FormLabel>
                        <Box
                            cursor="pointer"
                            onClick={() => fileInputRef.current.click()} // Pure box par click trigger kiya
                            w="40px"
                            h="40px"
                        >
                            {/* 3. Logic: Agar image select hui hai to Avatar dikhao, nahi to Add Icon */}
                            {pic ? (
                                <Avatar size="sm" src={pic} border="1px solid" borderColor="gray.200" />
                            ) : (
                                <Box
                                    w="100%"
                                    h="100%"
                                    borderRadius="full"
                                    bg="gray.100"
                                    border="2px dashed"
                                    borderColor="gray.300"
                                    display="flex"
                                    alignItems="center"
                                    justifyContent="center"
                                    _hover={{ bg: "gray.200", borderColor: "blue.400" }} // Hover effect
                                >
                                    <Icon as={AddIcon} color="gray.500" w={4} h={4} />
                                </Box>
                            )}

                            {/* 4. Red Remove Button: Sirf tab dikhao jab image select hui ho */}
                            {pic && (
                                <IconButton
                                    aria-label="Remove Image"
                                    icon={<SmallCloseIcon />}
                                    size="xs"
                                    colorScheme="red"
                                    rounded="full"
                                    position="absolute"
                                    top="-8px"
                                    right="-8px"
                                    onClick={removeImage} // Remove image function
                                    zIndex={2} // Taaki upar dikhe
                                />
                            )}
                        </Box>
                        {/* Hidden File Input: Ref linked */}
                        <Input
                            type="file"
                            hidden
                            ref={fileInputRef}
                            accept="image/*"
                            isDisabled={loading}
                            onChange={(e) => postDetails(e.target.files[0])}
                        />
                    </Box>
                </HStack>

                {/* Email Row */}
                <FormControl id="email" isRequired>
                    <FormLabel fontSize="xs" mb={1}>Email</FormLabel>

                    <HStack>
                        {/* Email Input */}
                        <Input
                            type="email"
                            placeholder="Enter email"
                            autoComplete="new-password"
                            isDisabled={loading || emailVerified}
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                // reset everything when email changes
                                setEmailVerified(false);
                                setOtpSent(false);
                                setOtp("");
                                setTimer(0);
                            }}
                        />

                        {/* Send OTP Button */}
                        {(!emailVerified && email) && (
                            <Button
                                size="sm"
                                onClick={handleSendOTP}
                                isDisabled={!email || timer > 0 || sendingOtp}
                                isLoading={sendingOtp}
                                loadingText="Sending..."
                            >
                                {timer > 0
                                    ? `Resend (${timer}s)`
                                    : otpSent
                                        ? "Resend"
                                        : "Send OTP"}
                            </Button>
                        )}

                        {/* OTP Input */}
                        {otpSent && !emailVerified && (
                            <>
                                <Input
                                    placeholder="OTP"
                                    maxW="100px"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                />

                                <Button size="sm" onClick={handleVerifyOTP}>
                                    Verify
                                </Button>
                            </>
                        )}

                        {/* Verified Tick */}
                        {emailVerified && (
                            <Box color="green.500" fontSize="sm">
                                <CheckIcon />
                            </Box>
                        )}
                    </HStack>
                </FormControl>

                {/* Row 3: Passwords */}

                <FormControl isRequired>
                    <FormLabel fontSize="xs" mb={1}>Password</FormLabel>
                    <InputGroup size="md">
                        <Input
                            type={show1 ? "text" : "password"}
                            placeholder="Password"
                            autoComplete="new-password"
                            isDisabled={!emailVerified || loading}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <InputRightElement width="3rem">
                            <Button h="1.5rem" size="xs" variant="ghost" onClick={() => setShow1(!show1)}>
                                {show1 ? "Hide" : "Show"}
                            </Button>
                        </InputRightElement>
                    </InputGroup>
                </FormControl>

                <FormControl isRequired>
                    <FormLabel fontSize="xs" mb={1}>Confirm</FormLabel>
                    <InputGroup size="md">
                        <Input
                            type={show2 ? "text" : "password"}
                            placeholder="Confirm"
                            autoComplete="new-password"
                            isDisabled={!emailVerified || loading}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                        <InputRightElement width="3rem">
                            <Button h="1.5rem" size="xs" variant="ghost" onClick={() => setShow2(!show2)}>
                                {show2 ? "Hide" : "Show"}
                            </Button>
                        </InputRightElement>
                    </InputGroup>
                </FormControl>


                <Button
                    colorScheme="blue"
                    width="100%"
                    size="md"
                    mt={2}
                    onClick={handleSignUp}
                    isLoading={loading}
                    isDisabled={!emailVerified}
                    loadingText="Signing up..."
                >
                    Sign Up
                </Button>
            </VStack>
        </Box>
    );
};