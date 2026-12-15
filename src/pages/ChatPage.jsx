import { useEffect } from 'react';
import { useIsMutating, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { fetchChatData } from '../api/chat.js';
import useChatStore from '../stores/useChatStore.js';
import useAuthStore from '../stores/useAuthStore.js';
import useChatSocket from '../hooks/useChatSocket.js';
import MessageForm from '../components/MessageForm.jsx';
import ChannelsList from '../components/ChannelsList.jsx';
import ChannelModal from '../components/ChannelModal.jsx';
import cleanText from '../utils/profanity.js';

const ChatPage = ({ socket }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const logout = useAuthStore((state) => state.logout);
    const token = useAuthStore((state) => state.token);

    const currentChannelId = useChatStore(
        (state) => state.currentChannelId,
    );

    const setCurrentChannelId = useChatStore(
        (state) => state.setCurrentChannelId,
    );

    const closeModal = useChatStore((state) => state.closeModal);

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
    const isChangingChannel = useIsMutating({
        mutationKey: ['change-channel', token],
    }) > 0;
    const channels = data?.channels;

    useEffect(() => {
        return () => closeModal();
    }, [closeModal]);
    useEffect(() => {
        if (error?.status === 401) {
            logout(token);
            closeModal();
            navigate('/login', { replace: true });
        }
    }, [error, navigate, closeModal, token, logout]);

    useEffect(() => {
        if (!channels) {
            return;
        }

        const currentChannelExists = channels.some(
            (channel) => (
                String(channel.id) === String(currentChannelId)
            ),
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
                <p className="form-error" role="alert">{t('chat.loadError')}</p>
                <button type="button" onClick={() => refetch()}>
                    {t('common.retry')}
                </button>
            </main>
        );
    }

    if (isPending) {
        return (
            <main className="page">
                <p role="status">{t('chat.loading')}</p>
            </main>
        );
    }

    const defaultChannel = channels.find(
        (channel) => channel.name.toLowerCase() === 'general',
    ) ?? channels[0];

    const currentChannel = channels.find(
        (channel) => String(channel.id) === String(currentChannelId),
    ) ?? defaultChannel;

    const channelMessages = currentChannel
        ? data.messages.filter((message) => (String(message.channelId) === String(currentChannel.id)),)
        : [];

    return (
        <>
            <main className="chat-layout">
                <ChannelsList
                    channels={channels}
                    currentChannelId={currentChannel?.id}
                    disabled={isSending || isChangingChannel}/>

                <section
                    className="chat-panel"
                    aria-labelledby="channel-title">
                    <header className="chat-header">
                        <h1 id="channel-title">
                            {currentChannel
                                ? t('channels.label', {name: currentChannel.name,})
                                : t('chat.title')}
                        </h1>
                        {isError && (
                            <p className="form-error" role="alert">
                                {t('chat.refreshError')}
                            </p>
                        )}
                    </header>

                    <div className="messages">
                        {channelMessages.length > 0 ? (
                            <ul className="messages-list">
                                {channelMessages.map((message) => (
                                    <li key={message.id} className="message">
                                        <strong>{message.username}: </strong>
                                        {cleanText(message.body)}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p>{currentChannel ? t('messages.empty') : t('messages.noChannels')}</p>
                        )}
                    </div>

                    <MessageForm channelId={currentChannel?.id} />
                </section>
            </main>
            <ChannelModal channels={channels} />
        </>
    );
};

export default ChatPage;