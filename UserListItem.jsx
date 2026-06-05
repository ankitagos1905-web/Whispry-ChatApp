import { Avatar, Box, Text, VStack, Tooltip, Spinner, Badge } from "@chakra-ui/react";

export const UserListItem = ({ user, handleFunction, isAdded, loading }) => {
    return (
        <Box
            onClick={!isAdded && !loading ? handleFunction : undefined}
            cursor={isAdded || loading ? "not-allowed" : "pointer"}
            bg={isAdded ? "gray.100" : "white"}
            _hover={
                !isAdded && !loading
                    ? {
                        bg: "teal.50",
                    }
                    : {}
            }
            w="100%"
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            px={3}
            py={2}
            mb={2}
            borderRadius="lg"
            borderWidth="1px"
            transition="0.2s ease"
            opacity={isAdded || loading ? 0.7 : 1}
        >
            {/* LEFT */}
            <Box display="flex" alignItems="center" flex="1" minW="0">
                <Avatar
                    name={user.name}
                    src={user.pic?.url}
                    mr={3}
                    size="sm"
                />

                <VStack align="start" spacing={0} flex="1" minW="0">
                    <Tooltip label={user.name}>
                        <Text fontWeight="600" fontSize="sm" isTruncated>
                            {user.name}
                        </Text>
                    </Tooltip>

                    <Tooltip label={user.email}>
                        <Text fontSize="xs" color="gray.500" isTruncated>
                            {user.email}
                        </Text>
                    </Tooltip>
                </VStack>
            </Box>

            {/* RIGHT */}
            <Box display="flex" alignItems="center" gap={2}>
                {isAdded && !loading && (
                    <Badge colorScheme="green" fontSize="0.7em">
                        Added
                    </Badge>
                )}

                {loading && <Spinner size="sm" />}
            </Box>
        </Box>
    );
};