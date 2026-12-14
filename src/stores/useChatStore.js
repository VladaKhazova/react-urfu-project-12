import { create } from 'zustand';

const useChatStore = create((set) => ({
    currentChannelId: null,

    setCurrentChannelId: (channelId) => {
        set({ currentChannelId: channelId });
    },
}));

export default useChatStore;