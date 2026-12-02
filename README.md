# Прогноз погоды

## Разработка

```sh
npm install
npm run dev
```

## Проверки и production-сборка

```sh
npm run lint
npm test
npm run build
npm run preview
npm run typecheck  # отдельно проверяет типы TypeScript
```

## Переменные окружения

Скопируйте `.env.example` в `.env.local` и укажите `VITE_OPENWEATHER_API_KEY`. Vite передаёт в клиентский код только переменные с префиксом `VITE_`, поэтому не храните в них секреты, которые должны оставаться на сервере. Для GitHub Pages задайте `VITE_BASE_PATH=/forecast-weather-project/` в `.env.production` или в окружении деплоя, затем выполните `npm run build-deploy`.

## Настройки ESLint (`eslint.config.cjs`)

В проекте используется flat-конфигурация ESLint 9. ESLint проверяет качество кода, а форматирование остаётся задачей Prettier — поэтому в настройках ESLint нет правил и плагинов для форматирования.

- `ignores` — исключает результаты сборки и установленные зависимости из проверки.
- `files` — задаёт, к каким JS-, TS- и Vue-файлам применяется блок конфигурации.
- `languageOptions.ecmaVersion` — версия синтаксиса JavaScript, которую понимает ESLint (`latest`).
- `languageOptions.sourceType` — тип файла; `module` включает синтаксис `import` и `export`.
- `languageOptions.globals` — объявляет доступные глобальные переменные. Значение `readonly` разрешает читать их, но запрещает переназначать.
- `parser` — выбирает парсер. TypeScript-парсер понимает синтаксис TS; `vue-eslint-parser` разбирает шаблоны Vue и передаёт содержимое `<script>` TypeScript-парсеру.
- `plugins` — подключает наборы правил. Само подключение плагина не включает его правила.
- `rules` — задаёт правила: `off` отключает правило, `warn` выдаёт предупреждение, `error` завершает проверку ошибкой. После рекомендованных наборов указаны настройки, которые имеют приоритет.
- `@typescript-eslint/no-explicit-any` — предупреждает об использовании `any`, но не блокирует проверку.
- `@typescript-eslint/no-unused-vars` — предупреждает о неиспользуемых объявлениях. Имена, начинающиеся с `_`, считаются намеренно неиспользуемыми.
- `vue/multi-word-component-names` — отключено, чтобы разрешить названия страниц вроде `Home.vue`.
- `no-unused-vars` и `no-undef` — отключены в базовой версии в пользу проверок, учитывающих TypeScript. Проверку типов выполняет `vue-tsc`.
- `@typescript-eslint/no-this-alias` — отключено, поскольку `throttle` сохраняет контекст вызова через `this`.

Полезные команды ESLint:

```sh
npm run lint                         # показать замечания
npm run lint:fix                     # применить автоматически исправимые изменения
npx eslint src/App.vue --print-config # показать итоговую конфигурацию для указанного файла
```

ESLint и Prettier не дублируют друг друга: ESLint ищет ошибки и проблемы качества кода, а Prettier форматирует его по настройкам `.prettierrc.json`.
