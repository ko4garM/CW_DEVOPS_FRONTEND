# Experiment Comparator — Frontend

Веб-интерфейс для управления экспериментами и сравнения производительности алгоритмов.

Приложение разработано с использованием React, TypeScript и Vite.

## Возможности

- Подключение к серверу по указанному URL.
- Сохранение адреса сервера в localStorage.
- Проверка доступности backend.
- Создание и удаление экспериментов.
- Добавление результатов измерений.
- Просмотр результатов и сравнение алгоритмов.
- Отображение статистики по времени выполнения, памяти и точности.

## Технологии

- React
- TypeScript
- Vite
- Vitest
- Testing Library
- Oxlint
- Prettier

## Запуск frontend

Установите Node.js и выполните:

    npm install
    npm run dev

Для production-сборки:

    npm run build
    npm run preview

## Проверки

    npm test
    npm run lint
    npm run format:check
    npm run build

## Backend

Для работы приложения необходим запущенный backend.

Репозиторий backend:
https://github.com/ko4garM/CW_DEVOPS

Docker-образ backend:

    ghcr.io/ko4garm/cw_devops:latest

Для запуска backend клонируйте его репозиторий и следуйте инструкциям в его README. При использовании Docker Compose:

    docker compose up -d --build

По умолчанию backend доступен по адресу:

    http://localhost:8080

## Подключение к серверу

При первом запуске приложение использует http://localhost:8080.

Адрес можно изменить в разделе «Подключение». Указанный URL сохраняется в localStorage браузера.

## Демо

Приложение опубликовано на GitHub Pages:

https://ko4garm.github.io/CW_DEVOPS_FRONTEND/
