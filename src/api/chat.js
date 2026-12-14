const request = async (path, token, options = {}) => {
    const response = await fetch(`/api/v1${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        const error = new Error('Ошибка запроса');
        error.status = response.status;
        throw error;
    }
    return response.json();
};

export const fetchChatData = async (token, signal) => {
    const [channels, messages] = await Promise.all([
        request('/channels', token, { signal }),
        request('/messages', token, { signal }),
    ]);
    return { channels, messages };
};

export const createMessage = async (token, message) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
        controller.abort();
    }, 15000);
    try {
        return await request('/messages', token, {
            method: 'POST',
            body: JSON.stringify(message),
            signal: controller.signal,
        });
    } finally {
        clearTimeout(timeoutId);
    }
};