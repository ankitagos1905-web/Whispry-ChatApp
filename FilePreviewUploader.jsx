import {
    Box,
    IconButton,
    Progress,
    Text
} from "@chakra-ui/react";
import { useState, useRef } from "react";

export const FilePreviewUploader = ({ files, setFiles }) => {
    const [dragActive, setDragActive] = useState(false);
    const inputRef = useRef();

    // Handle file add
    const handleFiles = (newFiles) => {
        const fileArray = Array.from(newFiles).map(file => ({
            file,
            preview: URL.createObjectURL(file),
            progress: 0
        }));


        setFiles(prev => [...prev, ...fileArray]);


    };

    // Drag events
    const handleDrop = (e) => {
        e.preventDefault();
        setDragActive(false);
        handleFiles(e.dataTransfer.files);
    };

    // Remove file
    const removeFile = (index) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    return (
        <Box
            border={dragActive ? "2px dashed blue" : "2px dashed gray"}
            p={2}
            borderRadius="md"
            onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
        >
            {/* Hidden Input */}
            <input
                type="file"
                multiple
                hidden
                ref={inputRef}
                onChange={(e) => handleFiles(e.target.files)}
            />
            {/* Click Area */}
            <Box
                textAlign="center"
                fontSize="sm"
                mb={2}
                cursor="pointer"
                onClick={() => inputRef.current.click()}
            >
                Drag & Drop or Click to Upload
            </Box>

            {/* Preview Strip */}
            <Box display="flex" gap={2} overflowX="auto">
                {files.map((item, index) => {
                    const { file, preview, progress } = item;

                    return (
                        <Box
                            key={index}
                            position="relative"
                            minW="80px"
                            h="80px"
                            border="1px solid #ccc"
                            borderRadius="md"
                            overflow="hidden"
                            flexShrink={0}
                        >
                            {/* IMAGE */}
                            {file.type.startsWith("image") && (
                                <img
                                    src={preview}
                                    alt="img"
                                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                />
                            )}

                            {/* VIDEO */}
                            {file.type.startsWith("video") && (
                                <video
                                    src={preview}
                                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                />
                            )}

                            {/* PDF / OTHER */}
                            {!file.type.startsWith("image") &&
                                !file.type.startsWith("video") && (
                                    <Box
                                        display="flex"
                                        alignItems="center"
                                        justifyContent="center"
                                        h="100%"
                                        fontSize="10px"
                                        textAlign="center"
                                        bg="gray.200"
                                        p={1}
                                    >
                                        {file.name.substring(0, 10)}
                                    </Box>
                                )}

                            {/* REMOVE BUTTON */}
                            <IconButton
                                icon={"✕"}
                                size="xs"
                                position="absolute"
                                top="2px"
                                right="2px"
                                colorScheme="red"
                                borderRadius="full"
                                onClick={() => removeFile(index)}
                            />

                            {/* PROGRESS */}
                            {progress > 0 && progress < 100 && (
                                <Progress
                                    value={progress}
                                    size="xs"
                                    position="absolute"
                                    bottom="0"
                                    width="100%"
                                />
                            )}
                        </Box>
                    );
                })}
            </Box>
        </Box>
    );
};