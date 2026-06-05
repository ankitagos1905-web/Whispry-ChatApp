import { Box, IconButton } from "@chakra-ui/react";
import { CloseIcon, ArrowBackIcon, ArrowForwardIcon } from "@chakra-ui/icons";
import { useState } from "react";
import { useEffect } from "react";

export const MediaViewer = ({ files, initialIndex, onClose }) => {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);

    const file = files[currentIndex] || files[0];

    const isImage = /\.(jpg|jpeg|png|webp|gif)$/i.test(file.url);
    const isVideo = /\.(mp4|webm|ogg)$/i.test(file.url);

    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, []);

    const next = () => {
        if (currentIndex < files.length - 1) {
            setCurrentIndex(currentIndex + 1);
        }
    };

    const prev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
        }
    };

    return (
        <Box
            position="fixed"
            top="0"
            left="0"
            w="100vw"
            h="100vh"
            bg="rgba(0,0,0,0.9)"
            zIndex="9999"
            display="flex"
            justifyContent="center"
            alignItems="center"
        >
            {/* CLOSE */}
            <IconButton
                icon={<CloseIcon />}
                position="absolute"
                top="20px"
                right="20px"
                onClick={onClose}
            />

            {/* PREV */}
            <IconButton
                icon={<ArrowBackIcon />}
                position="absolute"
                left="20px"
                onClick={prev}
                isDisabled={currentIndex === 0}
            />

            {/* NEXT */}
            <IconButton
                icon={<ArrowForwardIcon />}
                position="absolute"
                right="20px"
                onClick={next}
                isDisabled={currentIndex === files.length - 1}
            />

            {/* MEDIA */}
            {isImage && (
                <img
                    src={file.url}
                    style={{ maxHeight: "90%", maxWidth: "90%" }}
                />
            )}

            {isVideo && (
                <video
                    src={file.url}
                    controls
                    autoPlay
                    style={{ maxHeight: "90%", maxWidth: "90%" }}
                />
            )}
        </Box>
    );
};