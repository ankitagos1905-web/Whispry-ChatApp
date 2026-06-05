

export const uploadToCloudinary = async (file, userEmail) => {
    if (!file) return null;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "whispry_chat"); // Apna Unsigned Preset yahan likho

    // Folder logic: Email se folder path banana
    const userFolder = userEmail.replace(/[@.]/g, "_");
    formData.append("folder", `whispry/users/${userFolder}/chat_files`);

    try {
        const res = await fetch(
            `https://api.cloudinary.com/v1_1/dudsanbmq/image/upload`, // Apna Cloud Name dalo
            {
                method: "POST",
                body: formData,
            }
        );

        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.error?.message || "Upload failed");
        }

        const data = await res.json();
        return {
            url: data.secure_url,
            public_id: data.public_id,
            resource_type: data.resource_type
        };
    } catch (error) {
        console.error("Cloudinary Upload Error:", error);
        return null;
    }
};


export const uploadProfileImage = async (file, userEmail) => {
    if (!file) return null;
    const userFolder = userEmail.replace(/[@.]/g, "_");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "whispry_chat");
    formData.append("folder", `whispry/users/${userFolder}/profile`);

    try {
        const res = await fetch(
            `https://api.cloudinary.com/v1_1/dudsanbmq/image/upload`,
            {
                method: "POST",
                body: formData,
            }
        );

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error?.message || "Profile upload failed");
        }

        return {
            url: data.secure_url,
            public_id: data.public_id
        };

    } catch (error) {
        console.error("Profile Upload Error:", error);
        return null;
    }
};