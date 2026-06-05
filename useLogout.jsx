import { useNavigate } from "react-router-dom";
import { useChat } from "../context/ChatContext";
import axios from "axios";
import { useToast } from "@chakra-ui/react";

export const useLogout = () => {
    const navigate = useNavigate();
    const { setUser } = useChat();

    const toast = useToast();

    const successToast = (message) => {
        toast({
            title: "Logout successful",
            description: message,
            status: "success",
            position: "top-right",
            duration: 1500,
            isClosable: true,
        })
    }


    const logout = async () => {
        try {
            await axios.post("/api/auth/logout", {}, { withCredentials: true });
            successToast("Logged out successfully");
            setUser(null);
            navigate("/");

        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    return logout;
};