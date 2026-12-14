import { useForm } from '@mantine/form';
import { Link } from 'react-router';

const LoginPage = () => {
    const form = useForm({
        mode: 'controlled',

        initialValues: {
            username: '',
            password: '',
        },
    });

    return (
        <main className="page">
            <h1>Войти</h1>

            <form
                className="login-form"
                onSubmit={(event) => event.preventDefault()}
            >
                <label htmlFor="username">Имя пользователя</label>

                <input
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    {...form.getInputProps('username', { withError: false })}
                />

                <label htmlFor="password">Пароль</label>

                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    {...form.getInputProps('password', { withError: false })}
                />

                <button type="submit">Войти</button>
            </form>

            <Link to="/">На главную</Link>
        </main>
    );
};

export default LoginPage;