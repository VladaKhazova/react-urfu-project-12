import { useState } from 'react';
import { useForm } from '@mantine/form';
import { Link, useNavigate } from 'react-router';

const LoginPage = () => {
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm({
        mode: 'controlled',

        initialValues: {
            username: '',
            password: '',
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
                setError('Неверные имя пользователя или пароль');
                return;
            }

            if (!response.ok) {
                setError('Ошибка сервера. Попробуйте позже');
                return;
            }

            const data = await response.json();

            if (typeof data.token !== 'string' || !data.token) {
                setError('Сервер не вернул токен. Попробуйте позже');
                return;
            }

            localStorage.setItem('token', data.token);
            localStorage.setItem('username', data.username);
            navigate('/', { replace: true });
        } catch {
            setError('Не удалось выполнить вход. Попробуйте ещё раз');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="page">
            <h1>Войти</h1>

            <form
                className="login-form"
                onSubmit={form.onSubmit(handleSubmit)}
            >
                <label htmlFor="username">Имя пользователя</label>

                <input
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    required
                    disabled={isSubmitting}
                    {...form.getInputProps('username', { withError: false })}
                />

                <label htmlFor="password">Пароль</label>

                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    disabled={isSubmitting}
                    {...form.getInputProps('password', { withError: false })}
                />

                {error && (
                    <p className="form-error" role="alert">
                        {error}
                    </p>
                )}

                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Входим...' : 'Войти'}
                </button>
            </form>

            <Link to="/">На главную</Link>
        </main>
    );
};

export default LoginPage;