const request = async (path, token, options = {}) => {
    const { signal, ...requestOptions } = options;
    const controller = new AbortController();
    const abort = () => controller.abort();

    if (signal?.aborted) {
        abort();
    } else {
        signal?.addEventListener('abort', abort, { once: true });
    }

    const timeoutId = setTimeout(abort, 15000);

    try {
        const response = await fetch(`/api/v1${path}`, {
            ...requestOptions,
            signal: controller.signal,

            headers: {
                Authorization: `Bearer ${token}`,
                ...(requestOptions.body !== undefined
                    ? { 'Content-Type': 'application/json' }
                    : {}),
            }
        });

        if (!response.ok) {
            const error = new Error('Ошибка запроса');
            error.status = response.status;
            throw error;
        }

        return await response.json();
    } finally {
        clearTimeout(timeoutId);
        signal?.removeEventListener('abort', abort);
    }
};

export const fetchChatData = async (token, signal) => {
    const [channels, messages] = await Promise.all([
        request('/channels', token, { signal }),
        request('/messages', token, { signal }),
    ]);

    return { channels, messages };
};

export const createMessage = (token, message) => {
    return request('/messages', token, {
        method: 'POST',
        body: JSON.stringify(message),
    });
};

export const createChannel = (token, name) => {
    return request('/channels', token, {
        method: 'POST',
        body: JSON.stringify({ name }),
    });
};

export const renameChannel = (token, channelId, name) => {
    return request(`/channels/${encodeURIComponent(channelId)}`, token, {
        method: 'PATCH',
        body: JSON.stringify({ name }),
    });
};

export const removeChannel = (token, channelId) => {
    return request(`/channels/${encodeURIComponent(channelId)}`, token, {
        method: 'DELETE',
    });
};