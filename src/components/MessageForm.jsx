import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router';
import { Trans, useTranslation } from 'react-i18next';
import { createMessage } from '../api/chat.js';
import { addMessageToCache } from '../utils/chatCache.js';
import useAuthStore from '../stores/useAuthStore.js';
import cleanText from '../utils/profanity.js';

const MessageForm = ({ channelId }) => {
    const { t } = useTranslation();
    const [body, setBody] = useState('');
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const token = useAuthStore((state) => state.token);
    const username = useAuthStore((state) => state.username);
    const logout = useAuthStore((state) => state.logout);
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
                logout(token);
                navigate('/login', { replace: true });
                return;
            }

            void queryClient.invalidateQueries({
                queryKey: ['chat', token],
                exact: true,
            });
        },
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        const messageBody = body.trim();
        if (!messageBody || !channelId || mutation.isPending) {
            return;
        }
        mutation.mutate({
            body: cleanText(messageBody),
            channelId,
            username,
        });
    };

    if (!username) {
        return (
            <p className="form-error" role="alert">
                <Trans
                    i18nKey="messages.loginRequired"
                    components={{ login: <Link to="/login" /> }}
                />
            </p>
        );
    }

    return (
        <form className="message-form" onSubmit={handleSubmit}>
            <div className="message-controls">
                <input
                    type="text"
                    name="body"
                    aria-label={t('messages.new')}
                    placeholder={t('messages.placeholder')}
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
                    {mutation.isPending ? t('messages.sending') : t('messages.send')}
                </button>
            </div>

            {mutation.isError && (
                <p className="form-error" role="alert">
                    {t('messages.sendError')}
                </p>
            )}
        </form>
    );
};

export default MessageForm;