import { useEffect } from 'react';
import { notifications } from '@mantine/notifications';
import { useTranslation } from 'react-i18next';

const NetworkNotifications = () => {
    const { t } = useTranslation();

    useEffect(() => {
        const handleOffline = () => {
            notifications.hide('request-error');

            notifications.show({
                id: 'network-offline',
                color: 'red',
                message: t('notifications.offline'),
                autoClose: false,
                closeButtonProps: {
                    'aria-label': t('notifications.close'),
                },
            });
        };

        const handleOnline = () => {
            notifications.hide('network-offline');
        };
        window.addEventListener('offline', handleOffline);
        window.addEventListener('online', handleOnline);

        if (navigator.onLine === false) {
            handleOffline();
        }

        return () => {
            window.removeEventListener('offline', handleOffline);
            window.removeEventListener('online', handleOnline);
            notifications.hide('network-offline');
        };
    }, [t]);
    return null;
};

export default NetworkNotifications;