import { MantineProvider } from '@mantine/core';
import { Notifications, notifications } from '@mantine/notifications';
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import * as Sentry from '@sentry/react';
import { AppStoresContext } from './stores/AppStoresContext.js';
import createAppStores from './stores/createAppStores.js';
import initI18n from './i18n.js';
import App from './App.jsx';
import NetworkNotifications from './components/NetworkNotifications.jsx';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import './index.css';

const init = async (socket) => {
    const stores = createAppStores();
    const i18n = await initI18n();
    const showRequestError = (error, messageKey) => {
        if (error?.status === 401 || navigator.onLine === false) {
            return;
        }

        Sentry.captureException(error);
        notifications.show({
            id: 'request-error',
            color: 'red',
            message: i18n.t(messageKey),
            closeButtonProps: {
                'aria-label': i18n.t('notifications.close'),
            },
        }, stores.notificationsStore);
    };

    const queryClient = new QueryClient({
        queryCache: new QueryCache({
            onError: (error) => {
                showRequestError(error, 'notifications.loadError');
            },
        }),

        mutationCache: new MutationCache({
            onError: (error) => {
                if (!error?.status || error.status >= 500) {
                    showRequestError(error, 'notifications.requestError',);
                }
            },
        }),
    });
    document.documentElement.lang = 'ru';
    document.title = i18n.t('app.name');
    return (
        <AppStoresContext.Provider value={stores}>
            <I18nextProvider i18n={i18n}>
                <MantineProvider forceColorScheme="light">
                    <Notifications store={stores.notificationsStore} position="top-right" autoClose={5000} limit={3}/>
                    <QueryClientProvider client={queryClient}>
                        <NetworkNotifications />
                        <App socket={socket} />
                    </QueryClientProvider>
                </MantineProvider>
            </I18nextProvider>
        </AppStoresContext.Provider>
    );
};

export default init;