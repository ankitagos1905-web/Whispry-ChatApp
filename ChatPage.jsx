import { Box } from "@chakra-ui/react";
import { useChat } from "../context/ChatContext";
import { SideDrawer } from "../components/ChatPageComponents/SideDrawer";
import { MyChats } from "../components/ChatPageComponents/MyChats";
import { ChatBox } from "../components/ChatPageComponents/ChatBox";
import { useState } from "react";

export const ChatPage = () => {
    const [fetchAgain, setFetchAgain] = useState(false);
    const { user } = useChat();

    return (
        <div style={{ width: "100%" }}>
            {user && <SideDrawer />}
            <Box display="flex" h="91.5vh" p={2}>
                {user && <MyChats fetchAgain={fetchAgain} />}
                {user && <ChatBox fetchAgain={fetchAgain} setFetchAgain={setFetchAgain} />}
            </Box>
        </div>
    )
}