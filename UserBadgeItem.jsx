import { Avatar, Box, IconButton, Spinner, Text } from "@chakra-ui/react";
import { CloseIcon } from "@chakra-ui/icons";

export const UserBadgeItem = ({ user, handleDelete, isRemoving }) => {
    return (
        <Box
            display="flex"
            alignItems="center"
            bg="blue.100"
            borderRadius="full"
            px={2}
            py={1}
            m={1}
            maxW="fit-content"
        >
            {/* Avatar */}
            <Avatar
                size="xs"
                name={user.name}
                src={user.pic?.url}
                mr={1}
            />

            {/* Name */}
            <Text fontSize="sm" mr={1}>
                {user.name}
            </Text>

            {/* Remove button */}
            {isRemoving ? (
                <Spinner size="xs" />
            ) : (
                <IconButton
                    size="xs"
                    icon={<CloseIcon boxSize={2} />}
                    onClick={handleDelete}
                    variant="ghost"
                    aria-label="Remove user"
                />
            )}
        </Box>
    );
};