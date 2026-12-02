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

## Настройки ESLint (`eslint.config.cjs`)

В проекте используется flat-конфигурация ESLint 9. ESLint проверяет качество кода, а форматирование остаётся задачей Prettier — поэтому в настройках ESLint нет правил и плагинов для форматирования.

ESLint и Prettier не дублируют друг друга: ESLint ищет ошибки и проблемы качества кода, а Prettier форматирует его по настройкам `.prettierrc.json`.
