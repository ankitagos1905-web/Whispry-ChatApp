import {
    Box, Avatar, Text, VStack, HStack, Button, Input,
    FormControl, FormLabel, useToast, IconButton, Spinner
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";

import { useState, useEffect } from "react";
import { CheckIcon, CloseIcon, EditIcon, DeleteIcon } from "@chakra-ui/icons";
import axios from "axios";
import { uploadProfileImage } from "../../Config/uploadToCloudinary";


export const Profile = ({ user, onClose, setUser }) => {
    const toast = useToast();
    const navigate = useNavigate();

    const [editing, setEditing] = useState(null);

    const [name, setName] = useState(user.name);
    const [email, setEmail] = useState(user.email);
    const [pic, setPic] = useState(user?.pic?.url);

    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [emailVerified, setEmailVerified] = useState(false);

    const [timer, setTimer] = useState(0);

    // Separate loading states
    const [nameLoading, setNameLoading] = useState(false);
    const [emailLoading, setEmailLoading] = useState(false);
    const [otpLoading, setOtpLoading] = useState(false);
    const [imgLoading, setImgLoading] = useState(false);
    const [imgDeleting, setImgDeleting] = useState(false);

    // delete account state
    const [deletingAccount, setDeletingAccount] = useState(false);


    // ---------------- TIMER ----------------
    useEffect(() => {
        if (timer <= 0) return;

        const interval = setInterval(() => {
            setTimer((t) => t - 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [timer]);

    // ---------------- IMAGE UPLOAD ----------------
    const handleImage = async (file) => {
        if (!file) return;

        const preview = URL.createObjectURL(file);
        setPic(preview);

        try {
            const uploaded = await uploadProfileImage(file, user.email);

            await updateField("pic", {
                public_id: uploaded.public_id,
                url: uploaded.url
            }, "img");

        } catch (err) {
            console.log("Image error:", err.response?.data || err.message);
            setPic(user?.pic?.url);
        }
    };

    // ---------------- REMOVE IMAGE ----------------
    const removeImage = async () => {
        try {
            setImgDeleting(true);

            const { data } = await axios.delete(
                "/api/auth/remove-profile-image",
                { withCredentials: true }
            );

            if (data.success) {
                setUser(data.user);
                setPic(data.user.pic.url);
                setEditing(null);
                toast(
                    {
                        title: "Image removed",
                        status: "success",
                        position: "top-left",
                        isClosable: true,
                        duration: 1500

                    }
                );
            }
        } catch {
            toast({
                title: "Failed to remove image",
                status: "error"
            });
        } finally {
            setImgDeleting(false);
        }
    };

    // ---------------- UPDATE ----------------
    const updateField = async (field, value, type) => {
        try {
            if (type === "name") setNameLoading(true);
            if (type === "email") setEmailLoading(true);
            if (type === "img") setImgLoading(true);

            const { data } = await axios.put(
                "/api/auth/update-profile",
                { [field]: value },
                { withCredentials: true }
            );

            console.log("Update Response:", data);

            // safer check
            if (data?.user) {
                setUser(data.user);
                setEditing(null);

                toast({
                    title: `${field} updated`,
                    status: "success",
                    position: "top-left",
                    isClosable: true,
                    duration: 1500
                });
            } else {
                throw new Error("Invalid response");
            }

        } catch (err) {
            console.log("Update error:", err.response?.data || err.message);

            toast({
                title: "Update failed",
                description: err.response?.data?.message || "Something went wrong",
                status: "error",
                position: "top-left",
                isClosable: true,
                duration: 3500
            });

            if (field === "pic") {
                setPic(user?.pic?.url);
            }

        } finally {
            setNameLoading(false);
            setEmailLoading(false);
            setImgLoading(false);
            setEditing(null);
            setEmailVerified(false);
        }
    };

    // ---------------- OTP ----------------
    const sendOtp = async () => {
        try {
            setOtpLoading(true);

            await axios.post(
                "/api/otp/send-otp",
                { email },
                { withCredentials: true }
            );

            setOtpSent(true);
            setTimer(30);

            toast({
                title: "OTP sent",
                status: "success",
                position: "top-left",
                isClosable: true,
                duration: 2500
            });
        } catch {
            toast({
                title: "OTP error",
                status: "error",
                position: "top-left",
                isClosable: true,
                duration: 1500
            });
        } finally {
            setOtpLoading(false);
        }
    };

    const verifyOtp = async () => {
        try {
            setOtpLoading(true);

            const { data } = await axios.post(
                "/api/otp/verify-otp",
                { email, otp },
                { withCredentials: true }
            );

            if (data.success) {
                setEmailVerified(true);
                toast({
                    title: "Email verified",
                    status: "success",
                    position: "top-left",
                    isClosable: true,
                    duration: 2500
                });
            }
        } catch {
            toast({
                title: "Invalid OTP",
                status: "error",
                position: "top-left",
                isClosable: true,
                duration: 2500
            });
        } finally {
            setOtpLoading(false);
        }
    };

    const DeleteAccount = async () => {

        if (!window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
            return;
        }

        try {
            setDeletingAccount(true);
            const { data } = await axios.delete(
                "/api/auth/delete-account",
                { withCredentials: true }
            );

            if (data.success) {
                toast({
                    title: "Deleted Confirmation",
                    description: data.message,
                    status: "success",
                    position: "top-left",
                    isClosable: true,
                    duration: 2500
                });
                setUser(null);
                navigate("/");  // Redirect to home or login page after account deletion
            }

        } catch (error) {
            toast({
                title: "Failed to delete account",
                description: error.response?.data?.message || "Something went wrong",   
                status: "error",
                position: "top-left",
                isClosable: true,
                duration: 2500
            });
        } finally {
            setDeletingAccount(false);
        }
    };

    // ---------------- UI ----------------
    return (
        <Box maxW="420px" mx="auto" p={6} borderRadius="2xl" boxShadow="xl" position="relative">

            <IconButton
                icon={<CloseIcon />}
                size="sm"
                position="absolute"
                top={3}
                right={3}
                onClick={onClose}
            />

            <VStack spacing={6}>

                {/* IMAGE */}
                <Box position="relative">
                    <Avatar size="2xl" src={pic} name={name} />

                    {imgLoading && (
                        <Spinner position="absolute" top="40%" left="40%" />
                    )}

                    <Input
                        type="file"
                        hidden
                        id="img"
                        onChange={(e) => handleImage(e.target.files[0])}
                    />

                    <label htmlFor="img">
                        <IconButton
                            as="span"
                            icon={<EditIcon />}
                            size="sm"
                            position="absolute"
                            bottom={0}
                            right={0}
                            isDisabled={imgLoading}
                        />
                    </label>

                    {pic && user.pic?.public_id && (
                        <IconButton
                            icon={<DeleteIcon />}
                            size="sm"
                            colorScheme="red"
                            position="absolute"
                            top={0}
                            right={0}
                            onClick={removeImage}
                            isLoading={imgDeleting}
                        />
                    )}
                </Box>

                {/* NAME */}
                <FormControl>
                    <FormLabel>Name</FormLabel>
                    <HStack>
                        <Input
                            value={name}
                            isDisabled={editing !== "name"}
                            onChange={(e) => setName(e.target.value)}
                        />

                        {editing !== "name" ? (
                            <IconButton
                                icon={<EditIcon />}
                                onClick={() => setEditing("name")}
                            />
                        ) : (
                            <>
                                <Button
                                    onClick={() => updateField("name", name, "name")}
                                    isLoading={nameLoading}
                                    colorScheme="blue"
                                >
                                    Save
                                </Button>
                                <IconButton
                                    icon={<CloseIcon />}
                                    onClick={() => setEditing(null)}
                                />
                            </>
                        )}
                    </HStack>
                </FormControl>

                {/* EMAIL */}
                <FormControl>
                    <FormLabel>Email</FormLabel>

                    <HStack>
                        <Input
                            value={email}
                            isDisabled={editing !== "email"}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setOtpSent(false);
                                setEmailVerified(false);
                            }}
                        />

                        {editing !== "email" ? (
                            <IconButton
                                icon={<EditIcon />}
                                onClick={() => setEditing("email")}
                            />
                        ) : (
                            <IconButton
                                icon={<CloseIcon />}
                                onClick={() => setEditing(null)}
                            />
                        )}
                    </HStack>

                    {editing === "email" && !emailVerified && (
                        <HStack mt={2}>
                            <Input
                                placeholder="OTP"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                            />

                            {!otpSent ? (
                                <Button
                                    onClick={sendOtp}
                                    isLoading={otpLoading}
                                    isDisabled={timer > 0}
                                >
                                    {timer > 0 ? `Resend (${timer})` : "Send OTP"}
                                </Button>
                            ) : (
                                <Button
                                    onClick={verifyOtp}
                                    isLoading={otpLoading}
                                >
                                    Verify
                                </Button>
                            )}
                        </HStack>
                    )}

                    {emailVerified && (
                        <Text color="green.500">✔ Verified</Text>
                    )}

                    {emailVerified && editing === "email" && (
                        <Button
                            mt={2}
                            colorScheme="green"
                            onClick={() => updateField("email", email, "email")}
                            isLoading={emailLoading}
                        >
                            Save Email
                        </Button>
                    )}
                </FormControl>

                {/* button for delete account */}
                <Button
                    colorScheme="red"
                    onClick={DeleteAccount}
                    isLoading={deletingAccount}
                    loadingText="Deleting Account"
                    isDisabled={deletingAccount}
                    w="full"
                >
                    Delete Account
                </Button>
            </VStack>
        </Box>
    );
};