import {Anchor, Container, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';

const NotFoundPage = () => {
    const { t } = useTranslation();
    return (
        <Container size="sm" py="xl">
            <Stack align="center">
                <Title order={1}>{t('notFound.title')}
                </Title>
                <Text>{t('notFound.message')}</Text>
                <Anchor component={Link} to="/">{t('common.home')}
                </Anchor>
            </Stack>
        </Container>
    );
};

export default NotFoundPage;