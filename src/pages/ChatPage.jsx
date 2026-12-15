import { Box, Button, Container, Divider, Flex, Group, Loader, Paper, ScrollArea, Stack, Text} from '@mantine/core';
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
    const token = useAuthStore((state) => state.token);
    const logout = useAuthStore((state) => state.logout);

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
            <Container size="sm" py="xl">
                <Stack align="center">
                    <Text c="red" role="alert">{t('chat.loadError')}</Text>
                    <Button type="button" onClick={() => refetch()}>{t('common.retry')}</Button>
                </Stack>
            </Container>
        );
    }

    if (isPending) {
        return (
            <Container size="sm" py="xl">
                <Group justify="center">
                    <Loader size="sm" />
                    <Text role="status">{t('chat.loading')}</Text>
                </Group>
            </Container>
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
            <Container size="lg" px={0}>
                <Paper withBorder radius="md">
                    <Flex h="calc(100dvh - 100px)" mih={320}>
                        <ChannelsList
                            channels={channels}
                            currentChannelId={currentChannel?.id}
                            disabled={isSending || isChangingChannel}/>

                        <Divider orientation="vertical" />
                        <Stack
                            component="section"
                            flex={1}
                            miw={0}
                            gap={0}
                            aria-labelledby="channel-title">
                            <Box p="md">
                                <Text
                                    component="h1"
                                    id="channel-title"
                                    size="lg"
                                    fw={700}
                                    truncate>
                                    {currentChannel
                                        ? t('channels.label', {name: currentChannel.name,})
                                        : t('chat.title')}
                                </Text>

                                {isError && (<Text c="red" role="alert">{t('chat.refreshError')}</Text>)}
                            </Box>

                            <Divider />
                            <ScrollArea
                                flex={1}
                                mih={0}
                                p="md"
                                type="auto"
                                role="log"
                                aria-live="polite">
                                <Stack gap="sm">
                                    {channelMessages.length > 0
                                        ? channelMessages.map((message) => (
                                            <Text key={message.id}>
                                                <Text span fw={700}>{message.username}:{' '}</Text>
                                                {cleanText(message.body)}
                                            </Text>
                                        ))
                                        : (
                                            <Text c="dimmed">{currentChannel ? t('messages.empty') : t('messages.noChannels')}</Text>
                                        )}
                                </Stack>
                            </ScrollArea>
                            <Divider />

                            <MessageForm channelId={currentChannel?.id} />
                        </Stack>
                    </Flex>
                </Paper>
            </Container>
            <ChannelModal channels={channels} />
        </>
    );
};

export default ChatPage;