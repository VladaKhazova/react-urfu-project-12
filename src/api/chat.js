const request = async (path, token, signal) => {
    const response = await fetch(`/api/v1${path}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
        signal,
    });

    if (!response.ok) {
        const error = new Error('Не удалось загрузить данные');
        error.status = response.status;
        throw error;
    }
    return response.json();
};

export const fetchChatData = async (token, signal) => {
    const [channels, messages] = await Promise.all([
        request('/channels', token, signal),
        request('/messages', token, signal),
    ]);
    return { channels, messages };
};