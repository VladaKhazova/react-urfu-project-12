import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { addMessageToCache } from '../utils/chatCache.js';

const useChatSocket = (socket, token) => {
    const queryClient = useQueryClient();
    useEffect(() => {
        if (!token) {
            return;
        }

        const filters = {
            queryKey: ['chat', token],
            exact: true,
        };

        const refreshChat = async () => {
            await queryClient.cancelQueries(filters);
            await queryClient.invalidateQueries(filters);
        };

        const handleNewMessage = (message) => {
            void addMessageToCache(queryClient, token, message);
        };

        const handleConnect = () => {
            void refreshChat();
        };

        socket.on('newMessage', handleNewMessage);
        socket.on('connect', handleConnect);

        if (socket.connected) {
            handleConnect();
        }

        return () => {
            socket.off('newMessage', handleNewMessage);
            socket.off('connect', handleConnect);
        };
    }, [socket, token, queryClient]);
};

export default useChatSocket;