import { useStore } from 'zustand';
import { useAppStores } from './AppStoresContext.js';

const useAuthStore = (selector) => {
    const { authStore } = useAppStores();
    return useStore(authStore, selector);
};

export default useAuthStore;