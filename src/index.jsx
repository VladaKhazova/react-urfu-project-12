import './instrument.js';
import { createRoot } from 'react-dom/client';
import * as Sentry from '@sentry/react';
import { io } from 'socket.io-client';
import init from './init.jsx';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import './index.css';

const start = async () => {
    const socket = io();

    try {
        const app = await init(socket);

        const root = createRoot(document.getElementById('root'), {
            onUncaughtError: Sentry.reactErrorHandler(),
            onCaughtError: Sentry.reactErrorHandler(),
            onRecoverableError: Sentry.reactErrorHandler(),
        });

        root.render(app);
    } catch (error) {
        socket.disconnect();
        Sentry.captureException(error);
        console.error('Ошибка запуска приложения:', error);
    }
};

start();