import { Box, Button } from "@chakra-ui/react";
import { useRef } from "react";
import { UserBadgeItem } from "./UserBadgeItem";
import { useEffect } from "react";

export const BadgeScroll = ({ selectedUsers, handleDelete, removingUserId  }) => {
    const prevLength = useRef(0);
    const scrollRef = useRef();

    const scrollLeft = () => {
        scrollRef.current.scrollBy({ left: -150, behavior: "smooth" });
    };

    const scrollRight = () => {
        scrollRef.current.scrollBy({ left: 150, behavior: "smooth" });
    };

    useEffect(() => {
        if (selectedUsers.length > prevLength.current) {
            scrollRef.current?.scrollTo({
                left: scrollRef.current.scrollWidth,
                behavior: "smooth",
            });
        }
        prevLength.current = selectedUsers.length;
    }, [selectedUsers]);

    return (
        <Box display="flex" alignItems="center" w="100%">

            {/* Left Arrow (hide on mobile) */}
            <Button
                size="sm"
                onClick={scrollLeft}
                display={{ base: "none", md: "block" }}
            >
                ◀
            </Button>

            {/* Scrollable Row */}
            <Box
                ref={scrollRef}
                display="flex"
                overflowX="auto"
                whiteSpace="nowrap"
                mx={2}
                flex="1"
                gap={2}
                sx={{ scrollBehavior: "smooth" }}
                css={{
                    "&::-webkit-scrollbar": { height: "6px" },
                    "&::-webkit-scrollbar-thumb": {
                        background: "#CBD5E0",
                        borderRadius: "24px",
                    },
                }}
            >
                {selectedUsers.map((user) => (
                    <Box key={user._id} flex="0 0 auto">
                        <UserBadgeItem
                            user={user}
                            handleDelete={() => handleDelete(user)}
                            isRemoving={removingUserId === user._id}
                        />
                    </Box>
                ))}
            </Box>

            {/* Right Arrow (hide on mobile) */}
            <Button
                size="sm"
                onClick={scrollRight}
                display={{ base: "none", md: "block" }}
            >
                ▶
            </Button>
        </Box>
    );
};
