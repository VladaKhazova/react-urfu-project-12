import { Button, PasswordInput, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router';
import { signupUser } from '../api/auth.js';
import { signupValidation } from '../utils/signupValidator.js';
import useAuthStore from '../stores/useAuthStore.js';

const SignupPage = () => {
    const navigate = useNavigate();
    const setAuth = useAuthStore((state) => state.setAuth);
    const form = useForm({
        mode: 'controlled',

        initialValues: {
            username: '',
            password: '',
            confirmPassword: '',
        },

        validateInputOnBlur: true,
        validate: signupValidation,
    });

    const mutation = useMutation({
        mutationFn: signupUser,
        networkMode: 'always',
        retry: false,

        onSuccess: (data) => {
            setAuth(data);
            navigate('/', { replace: true });
        },

        onError: (error) => {
            if (error.status === 409) {
                form.setFieldError(
                    'username',
                    'Такой пользователь уже существует',
                );

                requestAnimationFrame(() => {
                    form.getInputNode('username')?.focus();
                });
            }
        },
    });

    const handleSubmit = (event) => {
        form.onSubmit(
            (values) => {
                if (!mutation.isPending) {
                    mutation.mutate(values);
                }
            },

            (errors) => {
                const firstField = Object.keys(errors)[0];
                form.getInputNode(firstField)?.focus();
            },
        )(event);
    };

    return (
        <main className="page">
            <h1>Регистрация</h1>

            <form
                className="signup-form"
                noValidate
                onSubmit={handleSubmit}>
                <TextInput
                    label="Имя пользователя"
                    name="username"
                    autoComplete="username"
                    required
                    autoFocus
                    disabled={mutation.isPending}
                    {...form.getInputProps('username')}/>
                <PasswordInput
                    label="Пароль"
                    name="password"
                    autoComplete="new-password"
                    required
                    disabled={mutation.isPending}
                    {...form.getInputProps('password')}/>
                <PasswordInput
                    label="Подтвердите пароль"
                    name="confirmPassword"
                    autoComplete="new-password"
                    required
                    disabled={mutation.isPending}
                    {...form.getInputProps('confirmPassword')}/>

                {mutation.isError && mutation.error.status !== 409 && (
                    <p className="form-error" role="alert">
                        Регистрация не подтверждена.
                        Попробуйте войти или повторите позже.
                    </p>
                )}

                <Button
                    type="submit"
                    color="var(--color-primary)"
                    loading={mutation.isPending}
                    disabled={mutation.isPending}>
                    Зарегистрироваться
                </Button>
            </form>

            <Link to="/login">Уже есть аккаунт? Войти</Link>
        </main>
    );
};

export default SignupPage;