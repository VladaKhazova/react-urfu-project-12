import { hasLength, matchesField } from '@mantine/form';

export const signupValidation = (t) => ({
    username: hasLength(
        { min: 3, max: 20 },
        t('validation.nameLength'),
    ),

    password: (value) => (
        value.length >= 6 ? null : t('validation.passwordLength')
    ),

    confirmPassword: (value, values) => (
        value
            ? matchesField(
                'password',
                t('validation.passwordMatch'),
            )(value, values)
            : t('validation.passwordConfirmation')
    ),
});