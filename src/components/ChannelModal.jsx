import { Box, Button, Group, Modal, Stack, Text, TextInput } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useForm } from '@mantine/form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { Trans, useTranslation } from 'react-i18next';
import { createChannel, renameChannel, removeChannel } from '../api/chat.js';
import { upsertChannelInCache, removeChannelFromCache } from '../utils/chatCache.js';
import { validateChannelName } from '../utils/channelValidator.js';
import { useAppStores } from '../stores/AppStoresContext.js';
import useChatStore from '../stores/useChatStore.js';
import useAuthStore from '../stores/useAuthStore.js';
import cleanText from '../utils/profanity.js';

const ChannelModalForm = ({ modal, channels }) => {
    const { t } = useTranslation();
    const { authStore, chatStore, notificationsStore } = useAppStores();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const token = useAuthStore((state) => state.token);
    const logout = useAuthStore((state) => state.logout);
    const closeModal = useChatStore((state) => state.closeModal);

    const setCurrentChannelId = useChatStore(
        (state) => state.setCurrentChannelId,
    );

    const channel = channels.find(
        (item) => String(item.id) === String(modal.channelId),
    );

    const isAdd = modal.type === 'add';
    const isRemove = modal.type === 'remove';
    const unavailable = !isAdd && !channel?.removable;

    const form = useForm({
        mode: 'controlled',
        initialValues: {
            name: isAdd ? '' : channel?.name ?? '',
        },
        validateInputOnBlur: true,
        validate: {
            name: (value) => (
                isRemove
                    ? null
                    : validateChannelName(t, value, channels, isAdd ? null : modal.channelId)
            ),
        },
    });

    const isCurrent = () => (
        authStore.getState().token === token
        && chatStore.getState().modal === modal
    );

    const mutation = useMutation({
        mutationKey: ['change-channel', token],
        networkMode: 'always',
        retry: false,

        mutationFn: (name) => {
            if (unavailable) {
                throw new Error('CHANNEL_UNAVAILABLE');
            }

            if (isAdd) {
                return createChannel(token, name);
            }

            if (isRemove) {
                return removeChannel(token, modal.channelId);
            }
            return renameChannel(token, modal.channelId, name);
        },

        onSuccess: async (result) => {
            if (isRemove) {
                await removeChannelFromCache(queryClient, token, result.id);
            } else {
                await upsertChannelInCache(queryClient, token, result);
            }

            if (!isCurrent()) {
                return;
            }

            if (isAdd) {
                setCurrentChannelId(result.id);
            }

            notifications.show({
                color: 'green',
                message: t(`notifications.channels.${modal.type}`),
                closeButtonProps: {
                    'aria-label': t('notifications.close'),
                },
            }, notificationsStore);
            closeModal();
        },

        onError: (error) => {
            if (!isCurrent()) {
                return;
            }
            if (error.status === 401) {
                logout(token);
                closeModal();
                navigate('/login', { replace: true });
                return;
            }

            void queryClient.invalidateQueries({
                queryKey: ['chat', token],
                exact: true,
            });
            requestAnimationFrame(() => {
                form.getInputNode('name')?.focus();
            });
        },
    });

    const busy = mutation.isPending;

    const requestError = mutation.error && t(
        `channels.errors.${mutation.error.status}`,
        {
            defaultValue: t('channels.errors.unconfirmed'),
        },
    );

    const handleClose = () => {
        if (!busy) {
            closeModal();
        }
    };

    const handleSubmit = (event) => {
        form.onSubmit(
            ({ name }) => {
                if (!busy && !unavailable) {
                    mutation.mutate(cleanText(name.trim()));
                }
            },
            () => form.getInputNode('name')?.focus(),
        )(event);
    };

    return (
        <Modal
            opened
            centered
            title={t(`channels.titles.${modal.type}`)}
            onClose={handleClose}
            closeOnEscape={!busy}
            closeOnClickOutside={!busy}
            closeButtonProps={{disabled: busy, 'aria-label': t('common.close'),}}
        >
            <Box component="form" noValidate onSubmit={handleSubmit}>
                <Stack>
                    {unavailable && (<Text c="red" role="alert">{t('channels.unavailable')}</Text>)}

                    {isRemove ? (
                        <Text>
                            <Trans
                                i18nKey="channels.confirmation"
                                values={{ name: channel?.name ?? '' }}
                                components={{strong: <Text span fw={700} />,}}
                            />
                        </Text>
                    ) : (
                        <TextInput
                            label={t('channels.name')}
                            data-autofocus
                            autoComplete="off"
                            disabled={busy || unavailable}
                            {...form.getInputProps('name')}
                            onChange={(event) => {
                                form.setFieldValue('name', event.currentTarget.value,);
                                mutation.reset();
                            }}
                        />
                    )}

                    {requestError && (<Text c="red" role="alert">{requestError}</Text>)}

                    <Group justify="flex-end">
                        <Button
                            type="button"
                            variant="default"
                            data-autofocus={isRemove || undefined}
                            disabled={busy}
                            onClick={handleClose}>
                            {t('common.cancel')}
                        </Button>

                        <Button
                            type="submit"
                            color={isRemove ? 'red' : undefined}
                            loading={busy}
                            disabled={busy || unavailable}>
                            {t(`channels.actions.${modal.type}`)}
                        </Button>
                    </Group>
                </Stack>
            </Box>
        </Modal>
    );
};

const ChannelModal = ({ channels }) => {
    const modal = useChatStore((state) => state.modal);
    if (!modal) {
        return null;
    }
    return (
        <ChannelModalForm
            key={`${modal.type}:${modal.channelId ?? 'new'}`}
            modal={modal}
            channels={channels}
        />
    );
};

export default ChannelModal;