import { ActionIcon, Menu } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import useChatStore from '../stores/useChatStore.js';

const ChannelsList = ({ channels, currentChannelId, disabled }) => {
    const { t } = useTranslation();
    const setCurrentChannelId = useChatStore(
        (state) => state.setCurrentChannelId,
    );

    const openModal = useChatStore(
        (state) => state.openModal,
    );

    return (
        <aside className="channels-panel">
            <div className="channels-heading">
                <h2>{t('channels.heading')}</h2>
                <ActionIcon
                    id="add-channel-button"
                    type="button"
                    variant="light"
                    color="var(--color-primary)"
                    aria-label={t('channels.titles.add')}
                    disabled={disabled}
                    onClick={() => openModal('add')}>
                    +
                </ActionIcon>
            </div>
            {channels.length === 0 && (<p>{t('channels.empty')}</p>)}
            <ul className="channels-list">
                {channels.map((channel) => (
                    <li key={channel.id} className="channel-row">
                        <button
                            type="button"
                            className="channel-button"
                            title={t('channels.label', {name: channel.name})}
                            disabled={disabled}
                            aria-pressed={String(channel.id) === String(currentChannelId)}
                            onClick={() => setCurrentChannelId(channel.id)}>
                            {t('channels.label', {name: channel.name})}
                        </button>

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
                                        color="var(--color-primary)"
                                        aria-label={t('channels.manage', {name: channel.name,})}
                                        disabled={disabled}>
                                        :
                                    </ActionIcon>
                                </Menu.Target>

                                <Menu.Dropdown>
                                    <Menu.Item
                                        onClick={() => {openModal('rename', channel.id)}}>
                                        {t('channels.actions.rename')}
                                    </Menu.Item>

                                    <Menu.Item
                                        color="red"
                                        onClick={() => {openModal('remove', channel.id);}}>
                                        {t('channels.actions.remove')}
                                    </Menu.Item>
                                </Menu.Dropdown>
                            </Menu>
                        )}
                    </li>
                ))}
            </ul>
        </aside>
    );
};

export default ChannelsList;