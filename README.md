# Чат (Slack)

[![hexlet-check](https://github.com/VladaKhazova/react-urfu-project-12/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/VladaKhazova/react-urfu-project-12/actions)

Напишите real-time приложение на React, используя AJAX, REST, websockets, React (с хуками) + Zustand + TanStack Query + @mantine/form

Учебный проект Хекслета: https://ru.hexlet.io/
Как это должно работать: https://files.hexlet.app/a/ose685

## Демо

[Открыть демо-чат](https://react-urfu-project-12-vhlsy.onrender.com)

## Возможности

- Регистрация, вход и выход
- Обмен сообщениями в реальном времени
- Создание, переименование и удаление каналов
- Фильтрация нецензурных слов
- Уведомления об успешных операциях и ошибках
- Русская локализация
- Мониторинг ошибок через Sentry

## Стек

- JavaScript
- React
- React Router
- Zustand
- TanStack Query
- Mantine и @mantine/form
- Socket.IO
- i18next
- Vite
- Sentry
- leo-profanity

## Установка

<!-- Опишите установку: клонирование, зависимости, переменные окружения -->

```bash
git clone https://github.com/VladaKhazova/react-urfu-project-12.git
cd react-urfu-project-12
make install
cp .env.example .env.local
```

## Разработка

Запустите сервер в первом терминале:

```bash
make start
```

Во втором терминале запустите Vite:

```bash
npm run dev
```

## Сборка и запуск

```bash
make build
make start
```

## Проверка кода

```bash
npm run lint
```

## Использование

<!-- Добавьте примеры запуска и запись asciinema — именно это смотрит работодатель -->

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
