### Hexlet tests and linter status:
[![Actions Status](https://github.com)](https://github.com)

# Чат (Slack)

Учебный проект «Чат» (упрощённый аналог Slack), реализованный в рамках курса «Фронтенд-разработчик» на Хекслете. Приложение поддерживает обмен сообщениями в реальном времени, создание, переименование и удаление каналов, регистрацию и авторизацию пользователей, фильтрацию нецензурной лексики и мониторинг ошибок.

**Демо:** https://hexlet-chat-vadimgug.onrender.com

---

## Стек технологий

* **Сборка:** Vite
* **UI и формы:** React, Mantine (`@mantine/core`, `@mantine/form`, `@mantine/notifications`), React Router
* **Управление состоянием и запросы:** Zustand, TanStack Query, Axios
* **Реалтайм:** Socket.IO (`socket.io-client`)
* **Локализация и фильтрация:** `i18next`, `react-i18next`, `leo-profanity`
* **Мониторинг ошибок:** Sentry (`@sentry/react`)

---

## Установка и локальный запуск

1. **Клонируйте репозиторий и установите зависимости:**
   ```bash
   git clone https://github.com
   cd frontend-project-12
   make install
   ```

2. **Настройте переменные окружения (опционально, для отправки ошибок в Sentry):**
   Создайте файл `.env` в корне проекта и укажите ваш DSN:
   ```env
   VITE_SENTRY_DSN=ваш_sentry_dsn
   ```

3. **Соберите проект и запустите сервер:**
   ```bash
   make build
   make start
   ```
   После запуска приложение будет доступно по адресу `http://localhost:5001`.
