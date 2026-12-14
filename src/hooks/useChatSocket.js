import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {addMessageToCache, upsertChannelInCache, removeChannelFromCache, refreshChatCache} from '../utils/chatCache.js';

const useChatSocket = (socket, token) => {
    const queryClient = useQueryClient();
    useEffect(() => {
        if (!token) {
            return;
        }

        const handleNewMessage = (message) => {
            void addMessageToCache(queryClient, token, message);
        };

        const handleChannelChange = (channel) => {
            void upsertChannelInCache(queryClient, token, channel);
        };

        const handleRemoveChannel = ({ id }) => {
            void removeChannelFromCache(queryClient, token, id);
        };

        const handleConnect = () => {
            void refreshChatCache(queryClient, token);
        };

        socket.on('newMessage', handleNewMessage);
        socket.on('newChannel', handleChannelChange);
        socket.on('renameChannel', handleChannelChange);
        socket.on('removeChannel', handleRemoveChannel);
        socket.on('connect', handleConnect);

        if (socket.connected) {
            handleConnect();
        }

        return () => {
            socket.off('newMessage', handleNewMessage);
            socket.off('newChannel', handleChannelChange);
            socket.off('renameChannel', handleChannelChange);
            socket.off('removeChannel', handleRemoveChannel);
            socket.off('connect', handleConnect);
        };
    }, [socket, token, queryClient]);
};

export default useChatSocket;