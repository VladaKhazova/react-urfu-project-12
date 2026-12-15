import { createStore } from 'zustand/vanilla';
import { createNotificationsStore } from '@mantine/notifications';

const createAppStores = () => {
    const chatStore = createStore((set) => ({
        currentChannelId: null,
        modal: null,

        setCurrentChannelId: (channelId) => {
            set({ currentChannelId: channelId });
        },

        openModal: (type, channelId = null) => {
            set({ modal: { type, channelId } });
        },

        closeModal: () => {
            set({ modal: null });
        },
    }));

    const resetChat = () => {
        chatStore.setState({
            currentChannelId: null,
            modal: null,
        });
    };

    const authStore = createStore((set, get) => ({
        token: localStorage.getItem('token'),
        username: localStorage.getItem('username'),

        setAuth: ({ token, username }) => {
            localStorage.setItem('token', token);
            localStorage.setItem('username', username);

            resetChat();
            set({ token, username });
        },

        logout: (expectedToken) => {
            if (expectedToken && get().token !== expectedToken) {
                return;
            }

            localStorage.removeItem('token');
            localStorage.removeItem('username');

            resetChat();
            set({ token: null, username: null });
        },
    }));

    return { chatStore, authStore, notificationsStore: createNotificationsStore(),};
};

export default createAppStores;