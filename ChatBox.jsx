import { Box } from "@chakra-ui/react";
import { useChat } from "../../context/ChatContext";
import { SingleChat } from "../miscellaneous/SingleChat";


export const ChatBox  = ({ fetchAgain, setFetchAgain }) => {
    const { selectedChat } = useChat();

    return (
        <Box
            display={{ base: selectedChat ? "flex" : "none", md: "flex" }}
            flexDirection="column"
            alignItems="center"
            p={3}
            bg="white"
            w={{ base: "100%", md: "70%" }}
            borderRadius="lg"
            borderWidth="1px"
        >
            {/* Chat UI will go here */}
            <SingleChat fetchAgain={fetchAgain} setFetchAgain={setFetchAgain} />
        </Box>
    )
}