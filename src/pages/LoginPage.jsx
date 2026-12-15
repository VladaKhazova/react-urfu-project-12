import { Anchor, Box, Button, Container, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import { isNotEmpty, useForm } from '@mantine/form';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { loginUser } from '../api/auth.js';
import useAuthStore from '../stores/useAuthStore.js';

const LoginPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const setAuth = useAuthStore((state) => state.setAuth);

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
    });

    const mutation = useMutation({
        mutationFn: loginUser,
        networkMode: 'always',
        retry: false,

        onSuccess: (data) => {
            setAuth(data);
            navigate('/', { replace: true });
        },
    });

    const handleSubmit = form.onSubmit((values) => {
        if (!mutation.isPending) {
            mutation.mutate(values);
        }
    });

    return (
        <Container size={420} py="xl">
            <Paper withBorder p="xl" radius="md">
                <Stack>
                    <Title order={1} size="h2">{t('auth.login')}</Title>

                    <Box
                        component="form"
                        noValidate
                        onSubmit={handleSubmit}>
                        <Stack>
                            <TextInput
                                label={t('auth.nickname')}
                                name="username"
                                autoComplete="username"
                                autoFocus
                                required
                                withAsterisk={false}
                                disabled={mutation.isPending}
                                {...form.getInputProps('username')}
                                onChange={(event) => {
                                    form.setFieldValue('username', event.currentTarget.value,);
                                    mutation.reset();
                                }}
                            />

                            <PasswordInput
                                label={t('auth.password')}
                                name="password"
                                autoComplete="current-password"
                                required
                                withAsterisk={false}
                                disabled={mutation.isPending}
                                visibilityToggleButtonProps={{'aria-label': t('auth.togglePassword'),}}
                                {...form.getInputProps('password')}
                                onChange={(event) => {
                                    form.setFieldValue('password', event.currentTarget.value,);
                                    mutation.reset();
                                }}
                            />

                            {mutation.isError && (
                                <Text c="red" role="alert">
                                    {t(mutation.error.status === 401 ? 'auth.errors.invalidCredentials' : 'auth.errors.loginFailed',)}
                                </Text>
                            )}

                            <Button
                                type="submit"
                                loading={mutation.isPending}
                                disabled={mutation.isPending}>
                                {t('auth.login')}
                            </Button>
                        </Stack>
                    </Box>

                    <Anchor component={Link} to="/signup">{t('auth.signup')}</Anchor>
                </Stack>
            </Paper>
        </Container>
    );
};

export default LoginPage;