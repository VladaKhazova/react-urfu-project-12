import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router';
import { createMessage } from '../api/chat.js';
import { addMessageToCache } from '../utils/chatCache.js';
import useAuthStore from "../stores/useAuthStore.js";

const MessageForm = ({ channelId }) => {
    const [body, setBody] = useState('');
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    const mutation = useMutation({
        mutationKey: ['send-message', token],
        mutationFn: (message) => createMessage(token, message),
        networkMode: 'always',
        retry: false,

        onSuccess: async (message) => {
            await addMessageToCache(queryClient, token, message);
            setBody('');
        },

        onError: (error) => {
            if (error.status === 401) {
                useAuthStore.getState().logout(token);
                navigate('/login', { replace: true });
                return;
            }

            void queryClient.invalidateQueries({
                queryKey: ['chat', token],
                exact: true,
            });
        }
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        const messageBody = body.trim();
        if (!messageBody || !channelId || mutation.isPending) {
            return;
        }
        mutation.mutate({
            body: messageBody,
            channelId,
            username
        });
    };

    if (!username) {
        return (
            <p className="form-error" role="alert">
                Для отправки сообщений нужно{' '}
                <Link to="/login">войти заново</Link>.
            </p>
        );
    }

    return (
        <form className="message-form" onSubmit={handleSubmit}>
            <div className="message-controls">
                <input
                    type="text"
                    name="body"
                    aria-label="Новое сообщение"
                    placeholder="Введите сообщение…"
                    autoComplete="off"
                    value={body}
                    disabled={!channelId || mutation.isPending}
                    onChange={(event) => {
                        setBody(event.target.value);
                        if (mutation.isError) {
                            mutation.reset();
                        }}}/>
                <button
                    type="submit"
                    disabled={!channelId || !body.trim() || mutation.isPending}>
                    {mutation.isPending ? 'Отправляем…' : 'Отправить'}
                </button>
            </div>

            {mutation.isError && (
                <p className="form-error" role="alert">
                    Отправка не подтверждена.
                    Проверьте историю сообщений перед повторной отправкой
                </p>
            )}
        </form>
    );
};

export default MessageForm;