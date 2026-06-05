import { Box, Button, Text } from "@chakra-ui/react";

export const DeleteConfirm = ({ onConfirm, onCancel }) => {
    return (
        <Box
            bg="white"
            boxShadow="md"
            borderRadius="md"
            p={2}
            display="flex"
            alignItems="center"
            gap={2}
            border="1px solid #E2E8F0"
        >
            <Text fontSize="xs">Delete?</Text>

            <Button size="xs" colorScheme="red" onClick={onConfirm}>
                Yes
            </Button>

            <Button size="xs" variant="ghost" onClick={onCancel}>
                No
            </Button>
        </Box>
    );
};