import { ActionIcon, Button, Group, Menu, ScrollArea, Stack, Text, Title} from '@mantine/core';
import { useTranslation } from 'react-i18next';
import useChatStore from '../stores/useChatStore.js';

const ChannelsList = ({ channels, currentChannelId, disabled }) => {
    const { t } = useTranslation();
    const setCurrentChannelId = useChatStore(
        (state) => state.setCurrentChannelId,
    );

    const openModal = useChatStore((state) => state.openModal);

    return (
        <Stack
            component="aside"
            w={{ base: 140, sm: 220 }}
            miw={{ base: 140, sm: 220 }}
            p={{ base: 'xs', sm: 'md' }}
            gap="md">
            <Group
                justify="space-between"
                wrap="nowrap"
                gap="xs">
                <Title order={2} size="h4">{t('channels.heading')}</Title>
                <ActionIcon
                    id="add-channel-button"
                    type="button"
                    variant="light"
                    title={t('channels.titles.add')}
                    disabled={disabled}
                    onClick={() => openModal('add')}>
                    +
                </ActionIcon>
            </Group>
            <ScrollArea flex={1} mih={0}>
                <Stack gap={4}>
                    {channels.length === 0 && (<Text size="sm">{t('channels.empty')}</Text>)}
                    {channels.map((channel) => (
                        <Group
                            key={channel.id}
                            wrap="nowrap"
                            gap={4}>
                            <Button
                                type="button"
                                flex={1}
                                miw={0}
                                justify="flex-start"
                                variant={String(channel.id) === String(currentChannelId) ? 'filled' : 'subtle'}
                                title={t('channels.label', {name: channel.name,})}
                                disabled={disabled}
                                aria-pressed={String(channel.id) === String(currentChannelId)}
                                onClick={() => {setCurrentChannelId(channel.id);}}>
                                {t('channels.label', {
                                    name: channel.name,
                                })}
                            </Button>

                            {channel.removable && (
                                <Menu
                                    position="bottom-end"
                                    withinPortal
                                    shadow="md">
                                    <Menu.Target>
                                        <ActionIcon
                                            id={`channel-menu-${channel.id}`}
                                            type="button"
                                            variant="subtle"
                                            aria-label={t('channels.manage')}
                                            disabled={disabled}>
                                            :
                                        </ActionIcon>
                                    </Menu.Target>

                                    <Menu.Dropdown>
                                        <Menu.Item
                                            onClick={() => {openModal('rename', channel.id,);}}>
                                            {t('channels.actions.rename')}
                                        </Menu.Item>

                                        <Menu.Item
                                            color="red"
                                            onClick={() => {openModal('remove', channel.id,);}}>
                                            {t('channels.actions.remove')}
                                        </Menu.Item>
                                    </Menu.Dropdown>
                                </Menu>
                            )}
                        </Group>
                    ))}
                </Stack>
            </ScrollArea>
        </Stack>
    );
};

export default ChannelsList;