import { useStore } from 'zustand';
import { useAppStores } from './AppStoresContext.js';

const useChatStore = (selector) => {
    const { chatStore } = useAppStores();
    return useStore(chatStore, selector);
};

export default useChatStore;