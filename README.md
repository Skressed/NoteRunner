# NoteRunner — Приложение для заметок

Современное SPA-приложение для управления заметками с todo-списками, построенное на **Nuxt.js 3** (Composition API), **Pinia** и **SCSS**.

## Стек технологий

| Слой | Технологии |
|---|---|
| Framework | Nuxt.js 3 (SPA mode) + Vue 3 Composition API |
| State | Pinia + pinia-plugin-persistedstate |
| Стили | SCSS/SASS + адаптивная верстка |
| Тесты | Vitest + happy-dom |
| Деплой | Docker + docker-compose |

## Функциональность

### Главная страница
- Список всех заметок в сетке (адаптивный grid)
- Превью до 3 задач каждой заметки (без возможности отметки)
- Переход к созданию / редактированию заметки
- Удаление с подтверждением через модальное окно

### Страница редактирования
- Создание новой заметки или редактирование существующей
- **Undo** (Ctrl+Z) / **Redo** (Shift+Ctrl+Z)
- Также поддерживается Ctrl+S для сохранения
- Отмена с подтверждением (если есть несохранённые изменения)
- Удаление с подтверждением
- Прогресс-бар выполнения задач

### Todo (Задачи)
- Добавление новой задачи (с авто-фокусом)
- Удаление задачи
- Редактирование текста inline
- Отметка как выполненной

### Хранение данных
- Автоматическая синхронизация с `localStorage` через Pinia persist
- Данные сохраняются после перезагрузки страницы

---

## Запуск через Docker

Установка зависимостей
```bash
npm install --legacy-peer-deps
```

```bash
docker-compose up
```

Приложение будет доступно по адресу: **http://localhost:3000**

Для пересборки:
```bash
docker-compose up --build
```

---

## Локальная разработка

**Требования:** Node.js 20+

```bash
# Установка зависимостей
npm install

# Запуск dev-сервера
npm run dev

# Сборка
npm run build

# Предпросмотр production-сборки
npm run preview
```

---

## Тестирование

```bash
npm test
```

Тесты покрывают логику `useUndoRedo` composable (8 тест-кейсов):
- Инициализация состояния
- Push новых состояний
- Undo / Redo
- Очистка redo-истории при новом действии
- Reset
- Защита от мутаций (deep clone)

---

## Структура проекта

```
notes-app/
├── assets/
│   └── styles/
│       ├── _variables.scss   # CSS-переменные и токены
│       ├── _mixins.scss      # SCSS-миксины
│       └── main.scss         # Глобальные стили и компоненты
├── components/
│   ├── AppHeader.vue         # Шапка приложения
│   ├── ConfirmModal.vue      # Переиспользуемое модальное окно подтверждения
│   ├── NoteCard.vue          # Карточка заметки для главной страницы
│   └── TodoItem.vue          # Пункт todo-списка
├── composables/
│   └── useUndoRedo.ts        # Логика undo/redo с history stack
├── pages/
│   ├── index.vue             # Главная страница (список заметок)
│   └── notes/
│       └── [id].vue          # Страница создания/редактирования
├── stores/
│   └── notes.ts              # Pinia store с persist
├── tests/
│   └── useUndoRedo.test.ts   # Unit-тесты
├── types/
│   └── index.ts              # TypeScript типы
├── app.vue
├── nuxt.config.ts
├── Dockerfile
├── docker-compose.yaml
└── package.json
```
