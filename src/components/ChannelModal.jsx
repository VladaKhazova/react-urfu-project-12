import { Button, Group, Modal, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { createChannel, renameChannel, removeChannel } from '../api/chat.js';
import { upsertChannelInCache, removeChannelFromCache } from '../utils/chatCache.js';
import useChatStore from '../stores/useChatStore.js';
import {validateChannelName} from "../utils/channelValidator.js";
import useAuthStore from "../stores/useAuthStore.js";

const labels = {
    add: 'Добавить',
    rename: 'Переименовать',
    remove: 'Удалить'
};

const errorMessages = {
    404: 'Канал уже удалён. Закройте окно и выберите другой канал',
    409: 'Канал с таким именем уже существует'
};

const ChannelModalForm = ({ modal, channels }) => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const closeModal = useChatStore((state) => state.closeModal);
    const setCurrentChannelId = useChatStore((state) => state.setCurrentChannelId);
    const token = localStorage.getItem('token');
    const channel = channels.find((item) => String(item.id) === String(modal.channelId));
    const isAdd = modal.type === 'add';
    const isRemove = modal.type === 'remove';
    const unavailable = !isAdd && !channel?.removable;

    const form = useForm({
        mode: 'controlled',
        initialValues: { name: isAdd ? '' : channel?.name ?? '' },
        validateInputOnBlur: true,
        validate: {
            name: (value) => isRemove
                ? null
                : validateChannelName(value, channels, isAdd ? null : modal.channelId),
        },
    });

    const isCurrent = () => (
        localStorage.getItem('token') === token
        && useChatStore.getState().modal === modal
    );

    const mutation = useMutation({
        mutationKey: ['change-channel', token],
        networkMode: 'always',
        retry: false,

        mutationFn: (name) => {
            if (unavailable) throw new Error('Канал недоступен для изменения');
            if (isAdd) return createChannel(token, name);
            if (isRemove) return removeChannel(token, modal.channelId);
            return renameChannel(token, modal.channelId, name);
        },

        onSuccess: async (result) => {
            if (isRemove) {
                await removeChannelFromCache(queryClient, token, result.id);
            } else {
                await upsertChannelInCache(queryClient, token, result);
            }
            if (!isCurrent()) return;
            if (isAdd) setCurrentChannelId(result.id);
            closeModal();
        },

        onError: (error) => {
            if (!isCurrent()) return;
            if (error.status === 401) {
                useAuthStore.getState().logout(token);
                closeModal();
                navigate('/login', { replace: true });
                return;
            }

            void queryClient.invalidateQueries({
                queryKey: ['chat', token],
                exact: true,
            });
            requestAnimationFrame(() => form.getInputNode('name')?.focus());
        },
    });

    const busy = mutation.isPending;
    const requestError = mutation.error && (
        errorMessages[mutation.error.status] ?? 'Операция не подтверждена. Проверьте список каналов перед повтором'
    );

    const handleClose = () => {
        if (!busy) closeModal();
    };

    const handleSubmit = (event) => {
        form.onSubmit(
            ({ name }) => {
                if (!busy && !unavailable) mutation.mutate(name.trim());
            },
            () => form.getInputNode('name')?.focus(),
        )(event);
    };

    return (
        <Modal
            opened
            centered
            title={`${labels[modal.type]} канал`}
            onClose={handleClose}
            closeOnEscape={!busy}
            closeOnClickOutside={!busy}
            closeButtonProps={{ disabled: busy, 'aria-label': 'Закрыть окно' }}>
            <form noValidate onSubmit={handleSubmit}>
                {unavailable && (<p className="form-error" role="alert">Канал уже удалён или недоступен для изменения</p>)}

                {isRemove
                    ? (<p className="channel-confirmation">Удалить канал <strong># {channel?.name}</strong> и все его сообщения?</p>)
                    : (
                        <TextInput
                        label="Имя канала"
                        data-autofocus
                        autoComplete="off"
                        disabled={busy || unavailable}
                        {...form.getInputProps('name')}
                        onChange={(event) => {
                            form.setFieldValue('name', event.currentTarget.value);
                            mutation.reset();
                        }}/>
                )}

                {requestError && (<p className="form-error channel-request-error" role="alert">{requestError}</p>)}

                <Group justify="flex-end" mt="md">
                    <Button
                        type="button"
                        variant="default"
                        data-autofocus={isRemove || undefined}
                        disabled={busy}
                        onClick={handleClose}>
                        Отменить
                    </Button>

                    <Button
                        type="submit"
                        color={isRemove ? 'var(--color-error)' : 'var(--color-primary)'}
                        loading={busy}
                        disabled={busy || unavailable}>
                        {labels[modal.type]}
                    </Button>
                </Group>
            </form>
        </Modal>
    );
};

const ChannelModal = ({ channels }) => {
    const modal = useChatStore((state) => state.modal);
    return modal ? (
        <ChannelModalForm
            key={`${modal.type}:${modal.channelId ?? 'new'}`}
            modal={modal}
            channels={channels}/>
    ) : null;
};

export default ChannelModal;