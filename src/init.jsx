import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import initI18n from './i18n.js';
import App from './App.jsx';

const init = async (socket) => {
    const i18n = await initI18n();
    const queryClient = new QueryClient();
    document.documentElement.lang = 'ru';
    document.title = i18n.t('app.name');
    return (
        <I18nextProvider i18n={i18n}>
            <MantineProvider forceColorScheme="light">
                <QueryClientProvider client={queryClient}>
                    <App socket={socket} />
                </QueryClientProvider>
            </MantineProvider>
        </I18nextProvider>
    );
};

export default init;