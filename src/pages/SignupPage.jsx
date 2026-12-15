import {Anchor, Box, Button, Container, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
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
        <Container size={420} py="xl">
            <Paper withBorder p="xl" radius="md">
                <Stack>
                    <Title order={1} size="h2">{t('auth.signup')}</Title>

                    <Box
                        component="form"
                        noValidate
                        onSubmit={handleSubmit}>
                        <Stack>
                            <TextInput
                                label={t('auth.username')}
                                name="username"
                                autoComplete="username"
                                autoFocus
                                required
                                withAsterisk={false}
                                disabled={mutation.isPending}
                                {...form.getInputProps('username')}
                            />

                            <PasswordInput
                                label={t('auth.password')}
                                name="password"
                                autoComplete="new-password"
                                required
                                withAsterisk={false}
                                disabled={mutation.isPending}
                                visibilityToggleButtonProps={{'aria-label': t('auth.togglePassword'),}}
                                {...form.getInputProps('password')}
                            />

                            <PasswordInput
                                label={t('auth.confirmPassword')}
                                name="confirmPassword"
                                autoComplete="new-password"
                                required
                                withAsterisk={false}
                                disabled={mutation.isPending}
                                visibilityToggleButtonProps={{'aria-label': t('auth.togglePassword'),}}
                                {...form.getInputProps('confirmPassword')}
                            />

                            {mutation.isError
                                && mutation.error.status !== 409 && (
                                    <Text c="red" role="alert">{t('auth.errors.signupFailed')}</Text>
                                )}

                            <Button
                                type="submit"
                                loading={mutation.isPending}
                                disabled={mutation.isPending}>
                                {t('auth.register')}
                            </Button>
                        </Stack>
                    </Box>

                    <Anchor component={Link} to="/login">{t('auth.loginLink')}</Anchor>
                </Stack>
            </Paper>
        </Container>
    );
};

export default SignupPage;