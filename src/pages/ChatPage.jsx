import { useEffect } from 'react';
import {useIsMutating, useQuery} from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { fetchChatData } from '../api/chat.js';
import useChatStore from '../stores/useChatStore.js';
import useChatSocket from "../hooks/useChatSocket.js";
import MessageForm from "../components/MessageForm.jsx";

const ChatPage = ({ socket }) => {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const currentChannelId = useChatStore((state) => state.currentChannelId);
    const setCurrentChannelId = useChatStore((state) => state.setCurrentChannelId);
    const {
        data,
        isPending,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: ['chat', token],
        queryFn: ({ signal }) => fetchChatData(token, signal),
        enabled: Boolean(token),
        retry: false,
    });
    useChatSocket(socket, token);
    const isSending = useIsMutating({
        mutationKey: ['send-message', token],
    }) > 0;
    const channels = data?.channels;

    useEffect(() => {
        if (error?.status === 401) {
            localStorage.removeItem('token');
            navigate('/login', { replace: true });
        }
    }, [error, navigate]);

    useEffect(() => {
        if (!channels) {
            return;
        }

        const currentChannelExists = channels.some(
            (channel) => String(channel.id) === String(currentChannelId),
        );

        if (!currentChannelExists) {
            const defaultChannel = channels.find(
                (channel) => channel.name.toLowerCase() === 'general',
            ) ?? channels[0];
            setCurrentChannelId(defaultChannel?.id ?? null);
        }
    }, [channels, currentChannelId, setCurrentChannelId]);

    if (error?.status === 401) {
        return null;
    }

    if (isError && !data) {
        return (
            <main className="page">
                <p className="form-error" role="alert">Не удалось загрузить чат. Попробуйте ещё раз</p>
                <button type="button" onClick={() => refetch()}>
                    Повторить
                </button>
            </main>
        );
    }

    if (isPending) {
        return (
            <main className="page">
                <p role="status">Загрузка чата...</p>
            </main>
        );
    }

    const currentChannel = channels.find((channel) => String(channel.id) === String(currentChannelId)) ?? channels[0];
    const channelMessages = currentChannel
        ? data.messages.filter((message) => (String(message.channelId) === String(currentChannel.id)))
        : [];

    return (
        <main className="chat-layout">
            <aside className="channels-panel">
                <h2>Каналы</h2>
                {channels.length === 0 && <p>Каналов пока нет.</p>}
                <ul className="channels-list">
                    {channels.map((channel) => (
                        <li key={channel.id}>
                            <button
                                type="button"
                                className="channel-button"
                                disabled={isSending}
                                aria-pressed={String(channel.id) === String(currentChannel?.id)}
                                onClick={() => setCurrentChannelId(channel.id)}>
                                # {channel.name}
                            </button>
                        </li>
                    ))}
                </ul>
            </aside>

            <section
                className="chat-panel"
                aria-labelledby="channel-title">
                <header className="chat-header">
                    <h1 id="channel-title">{currentChannel ? `# ${currentChannel.name}` : 'Чат'}</h1>
                    {isError && (
                        <p className="form-error" role="alert">
                            Не удалось обновить чат. Проверьте соединение.
                        </p>
                    )}
                </header>

                <div className="messages">
                    {channelMessages.length > 0 ? (
                        <ul className="messages-list">
                            {channelMessages.map((message) => (
                                <li key={message.id} className="message">
                                    <strong>{message.username}: </strong>
                                    {message.body}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p>{currentChannel ? 'Сообщений пока нет.' : 'Нет доступных каналов.'}</p>
                    )}
                </div>

                <MessageForm channelId={currentChannel?.id} />
            </section>
        </main>
    );
};

export default ChatPage;