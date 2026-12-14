import { createRoot } from 'react-dom/client';
import { io } from 'socket.io-client';
import init from './init.jsx';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import './index.css';

const start = async () => {
    const socket = io();

    try {
        const app = await init(socket);

        const root = createRoot(document.getElementById('root'));
        root.render(app);
    } catch (error) {
        socket.disconnect();
        console.error('Ошибка запуска приложения:', error);
    }
};

start();