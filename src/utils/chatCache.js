const queuesByClient = new WeakMap();

const updateChatCache = (queryClient, token, update, refresh = false,) => {
    let queues = queuesByClient.get(queryClient);
    if (!queues) {
        queues = new Map();
        queuesByClient.set(queryClient, queues);
    }

    const previous = queues.get(token) ?? Promise.resolve();
    const operation = previous
        .catch(() => undefined)
        .then(async () => {
            const filters = {
                queryKey: ['chat', token],
                exact: true,
            };

            const wasFetching = queryClient.isFetching(filters) > 0;

            if (wasFetching) {
                await queryClient.cancelQueries(filters);
            }
            queryClient.setQueryData(filters.queryKey, (oldData) => (
                oldData ? update(oldData) : oldData
            ));

            if (refresh || wasFetching || !queryClient.getQueryData(filters.queryKey)
            ) {
                void queryClient.invalidateQueries(filters);
            }
        });

    queues.set(token, operation);

    const cleanup = () => {
        if (queues.get(token) === operation) {
            queues.delete(token);
        }
    };

    void operation.then(cleanup, cleanup);
    return operation;
};

export const addMessageToCache = (queryClient, token, message,) =>
    updateChatCache(queryClient, token, (data) => {
    const exists = data.messages.some(
        (item) => String(item.id) === String(message.id),
    );

    return exists ? data : { ...data, messages: [...data.messages, message],};
});

export const upsertChannelInCache = (queryClient, token, channel,) =>
    updateChatCache(queryClient, token, (data) => {
    const exists = data.channels.some(
        (item) => String(item.id) === String(channel.id),
    );

    return {
        ...data,
        channels: exists
            ? data.channels.map((item) =>
                (String(item.id) === String(channel.id) ? { ...item, ...channel } : item
            ))
            : [...data.channels, channel],
    };
});

export const removeChannelFromCache = (queryClient, token, channelId,) =>
    updateChatCache(queryClient, token, (data) => ({
    ...data,
    channels: data.channels.filter((channel) => String(channel.id) !== String(channelId),),
    messages: data.messages.filter((message) => String(message.channelId) !== String(channelId),),
}));

export const refreshChatCache = (queryClient, token) => {
    return updateChatCache(queryClient, token, (data) => data, true,);
};