import { hasLength } from '@mantine/form';
import cleanText from './profanity.js';

export const validateChannelName = (t, value, channels, excludedId = null,) => {
    const name = cleanText(value.trim());
    const lengthError = hasLength(
        { min: 3, max: 20 },
        t('validation.nameLength'),
    )(name);

    if (lengthError) {
        return lengthError;
    }

    const exists = channels.some((channel) => (
        String(channel.id) !== String(excludedId)
        && cleanText(channel.name.trim()).toLowerCase()
        === name.toLowerCase()
    ));

    return exists ? t('validation.uniqueChannel') : null;
};