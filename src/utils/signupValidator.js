import { hasLength, matchesField } from '@mantine/form';

export const signupValidation = {
    username: hasLength(
        { min: 3, max: 20 },
        'От 3 до 20 символов',
    ),

    password: (value) => (
        value.length >= 6 ? null : 'Не менее 6 символов'
    ),

    confirmPassword: (value, values) => (
        value
            ? matchesField(
                'password',
                'Пароли должны совпадать',)(value, values)
            : 'Подтвердите пароль'
    ),
};