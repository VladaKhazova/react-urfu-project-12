export const addMessageToCache = async (queryClient, token, message,) => {
    const queryKey = ['chat', token];
    const filters = { queryKey, exact: true };
    const wasFetching = queryClient.isFetching(filters) > 0;

    if (wasFetching) {
        await queryClient.cancelQueries(filters);
    }

    queryClient.setQueryData(queryKey, (oldData) => {
        if (!oldData) {
            return oldData;
        }
        const messageExists = oldData.messages.some(
            (item) => String(item.id) === String(message.id),
        );
        if (messageExists) {
            return oldData;
        }
        return {
            ...oldData,
            messages: [...oldData.messages, message],
        };
    });

    if (wasFetching || !queryClient.getQueryData(queryKey)) {
        void queryClient.invalidateQueries(filters);
    }
};