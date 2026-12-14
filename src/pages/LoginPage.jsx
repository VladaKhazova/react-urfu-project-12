import { useState } from 'react';
import { isNotEmpty, useForm } from '@mantine/form';
import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import useAuthStore from '../stores/useAuthStore.js';

const LoginPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const setAuth = useAuthStore((state) => state.setAuth);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm({
        mode: 'controlled',

        initialValues: {
            username: '',
            password: '',
        },

        validate: {
            username: isNotEmpty(t('validation.required')),
            password: isNotEmpty(t('validation.required')),
        },

        onValuesChange: () => setError(''),
    });

    const handleSubmit = async (values) => {
        setError('');
        setIsSubmitting(true);

        try {
            const response = await fetch('/api/v1/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },

                body: JSON.stringify(values),
            });

            if (response.status === 401) {
                setError('auth.errors.invalidCredentials');
                return;
            }

            if (!response.ok) {
                setError('auth.errors.server');
                return;
            }

            const data = await response.json();

            if (typeof data.token !== 'string' || !data.token) {
                setError('auth.errors.missingToken');
                return;
            }

            setAuth(data);
            navigate('/', { replace: true });
        } catch {
            setError('auth.errors.loginFailed');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="page">
            <h1>{t('auth.login')}</h1>

            <form
                className="login-form"
                noValidate
                onSubmit={form.onSubmit(handleSubmit)}
            >
                <label htmlFor="username">{t('auth.username')}</label>

                <input
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    required
                    disabled={isSubmitting}
                    {...form.getInputProps('username', { withError: false })}
                />

                {form.errors.username && (
                    <p className="form-error" role="alert">
                        {form.errors.username}
                    </p>
                )}

                <label htmlFor="password">{t('auth.password')}</label>

                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    disabled={isSubmitting}
                    {...form.getInputProps('password', { withError: false })}
                />

                {form.errors.password && (
                    <p className="form-error" role="alert">
                        {form.errors.password}
                    </p>
                )}

                {error && (
                    <p className="form-error" role="alert">
                        {t(error)}
                    </p>
                )}

                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? t('auth.loggingIn') : t('auth.login')}
                </button>
            </form>

            <Link to="/signup">{t('auth.signup')}</Link>
        </main>
    );
};

export default LoginPage;