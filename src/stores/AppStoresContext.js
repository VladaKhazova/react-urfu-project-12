import { createContext, useContext } from 'react';

export const AppStoresContext = createContext(null);

export const useAppStores = () => {
    const stores = useContext(AppStoresContext);

    if (!stores) {
        throw new Error('APP_STORES_PROVIDER_MISSING');
    }

    return stores;
};