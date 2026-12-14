import { Button, PasswordInput, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { signupUser } from '../api/auth.js';
import { signupValidation } from '../utils/signupValidator.js';
import useAuthStore from '../stores/useAuthStore.js';

const SignupPage = () => {
    const { t } = useTranslation();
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
        validate: signupValidation(t),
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
                    t('auth.errors.userExists'),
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
            <h1>{t('auth.signup')}</h1>

            <form
                className="signup-form"
                noValidate
                onSubmit={handleSubmit}>
                <TextInput
                    label={t('auth.username')}
                    name="username"
                    autoComplete="username"
                    required
                    autoFocus
                    disabled={mutation.isPending}
                    {...form.getInputProps('username')}/>
                <PasswordInput
                    label={t('auth.password')}
                    name="password"
                    autoComplete="new-password"
                    visibilityToggleButtonProps={{'aria-label': t('auth.togglePassword'),}}
                    required
                    disabled={mutation.isPending}
                    {...form.getInputProps('password')}/>
                <PasswordInput
                    label={t('auth.confirmPassword')}
                    name="confirmPassword"
                    autoComplete="new-password"
                    visibilityToggleButtonProps={{'aria-label': t('auth.togglePassword'),}}
                    required
                    disabled={mutation.isPending}
                    {...form.getInputProps('confirmPassword')}/>

                {mutation.isError && mutation.error.status !== 409 && (
                    <p className="form-error" role="alert">
                        {t('auth.errors.signupFailed')}
                    </p>
                )}

                <Button
                    type="submit"
                    color="var(--color-primary)"
                    loading={mutation.isPending}
                    disabled={mutation.isPending}>
                    {t('auth.register')}
                </Button>
            </form>

            <Link to="/login">{t('auth.loginLink')}</Link>
        </main>
    );
};

export default SignupPage;