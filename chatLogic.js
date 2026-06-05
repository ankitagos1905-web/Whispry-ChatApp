export const getSender = (loggedUser, users) => {
    const otherUser = users[0]._id === loggedUser._id ? users[1] : users[0];
    return otherUser.name;
}


export const getSenderFull = (loggedUser, users) => {
    const otherUser = users[0]._id === loggedUser._id ? users[1] : users[0];
    return otherUser;
}

export const isSameUser = (messages, m, i, userId) => {
    return (
        i < messages.length - 1 &&
        (messages[i + 1].sender._id !== m.sender._id ||
            messages[i + 1].sender._id === undefined) &&
        messages[i].sender._id !== userId
    );
};

export const isLastMessage = (messages, i, userId) => {
    return (
        i === messages.length - 1 &&
        messages[messages.length - 1].sender._id !== userId &&
        messages[messages.length - 1].sender._id
    );
};

export const isSameSenderMargin = (messages, m, i, userId) => {
    // If the message is from the OTHER user
    if (m.sender._id !== userId) {
        if (
            i < messages.length - 1 &&
            messages[i + 1].sender._id === m.sender._id
        ) {
            return 33; // Margin to align with messages that HAVE an avatar
        } else if (
            (i < messages.length - 1 &&
                messages[i + 1].sender._id !== m.sender._id) ||
            i === messages.length - 1
        ) {
            return 0; // No margin needed because the avatar is present here
        }
    }

    // If the message is from YOU (the sender)
    return "auto";
};