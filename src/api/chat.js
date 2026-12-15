import apiRoutes from './routes.js';

const request = async (url, token, options = {}) => {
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
        const response = await fetch(url, {
            ...requestOptions,
            signal: controller.signal,

            headers: {
                Authorization: `Bearer ${token}`,
                ...(requestOptions.body !== undefined
                    ? { 'Content-Type': 'application/json' }
                    : {}),
            },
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
        request(apiRoutes.channels(), token, { signal }),
        request(apiRoutes.messages(), token, { signal }),
    ]);

    return { channels, messages };
};

export const createMessage = (token, message) => (
    request(apiRoutes.messages(), token, {
        method: 'POST',
        body: JSON.stringify(message),
    })
);

export const createChannel = (token, name) => (
    request(apiRoutes.channels(), token, {
        method: 'POST',
        body: JSON.stringify({ name }),
    })
);

export const renameChannel = (token, channelId, name) => (
    request(apiRoutes.channel(channelId), token, {
        method: 'PATCH',
        body: JSON.stringify({ name }),
    })
);

export const removeChannel = (token, channelId) => (
    request(apiRoutes.channel(channelId), token, {
        method: 'DELETE',
    })
);