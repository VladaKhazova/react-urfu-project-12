import { create } from 'zustand';
import useChatStore from './useChatStore.js';

const resetChat = () => {
    useChatStore.setState({
        currentChannelId: null,
        modal: null,
    });
};

const useAuthStore = create((set, get) => ({
    token: localStorage.getItem('token'),
    username: localStorage.getItem('username'),

    setAuth: ({ token, username }) => {
        localStorage.setItem('token', token);
        localStorage.setItem('username', username);

        resetChat();
        set({ token, username });
    },

    logout: (expectedToken) => {
        if (expectedToken && get().token !== expectedToken) return;

        localStorage.removeItem('token');
        localStorage.removeItem('username');

        resetChat();
        set({ token: null, username: null });
    },
}));

export default useAuthStore;