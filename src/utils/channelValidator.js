import { hasLength } from '@mantine/form';

const checkLength = hasLength(
    { min: 3, max: 20 },
    'От 3 до 20 символов',
);

export const validateChannelName = (value, channels, excludedId = null,) => {
    const name = value.trim();
    const lengthError = checkLength(name);

    if (lengthError) {
        return lengthError;
    }

    const exists = channels.some((channel) => (
        String(channel.id) !== String(excludedId)
        && channel.name.trim().toLowerCase() === name.toLowerCase()
    ));

    return exists ? 'Канал с таким именем уже существует' : null;
};