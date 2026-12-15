import { useEffect } from 'react';
import { notifications } from '@mantine/notifications';
import { useTranslation } from 'react-i18next';
import { useAppStores } from '../stores/AppStoresContext.js';

const NetworkNotifications = () => {
    const { t } = useTranslation();
    const { notificationsStore } = useAppStores();

    useEffect(() => {
        const handleOffline = () => {
            notifications.hide('request-error', notificationsStore);

            notifications.show({
                id: 'network-offline',
                color: 'red',
                message: t('notifications.offline'),
                autoClose: false,
                closeButtonProps: {
                    'aria-label': t('notifications.close'),
                },
            }, notificationsStore);
        };

        const handleOnline = () => {
            notifications.hide('network-offline', notificationsStore);
        };
        window.addEventListener('offline', handleOffline);
        window.addEventListener('online', handleOnline);

        if (navigator.onLine === false) {
            handleOffline();
        }

        return () => {
            window.removeEventListener('offline', handleOffline);
            window.removeEventListener('online', handleOnline);
            notifications.hide('network-offline', notificationsStore);};
    }, [t, notificationsStore]);
    return null;
};

export default NetworkNotifications;