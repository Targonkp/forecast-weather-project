const tsParser = require("@typescript-eslint/parser");
const tsPlugin = require("@typescript-eslint/eslint-plugin");
const vuePlugin = require("eslint-plugin-vue");
const vueParser = require("vue-eslint-parser");

module.exports = [
  // Игнорируем результаты сборки и сторонние зависимости.
  {
    ignores: ["dist/**", "coverage/**", "node_modules/**"],
  },
  // Общие параметры для JavaScript/TypeScript и Vue SFC.
  {
    files: ["src/**/*.{js,cjs,mjs,ts,tsx}", "src/**/*.vue", "tests/**/*.{ts,tsx}", "*.{js,cjs,mjs,ts,tsx}"],
    languageOptions: {
      ecmaVersion: "latest", // Разрешает современный синтаксис JavaScript.
      sourceType: "module", // Файлы используют import/export.
      globals: {
        process: "readonly",
        console: "readonly",
        URL: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        window: "readonly",
        document: "readonly",
      },
    },
    rules: {
      "no-unused-vars": "off", // Вместо базового правила используется TS-версия ниже.
      "no-undef": "off", // TypeScript сам проверяет объявления переменных.
    },
  },
  // TypeScript: отдельный parser нужен для корректной проверки типов.
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parser: tsParser,
      parserOptions: { ecmaVersion: "latest", sourceType: "module" },
    },
    plugins: { "@typescript-eslint": tsPlugin },
    rules: {
      ...tsPlugin.configs.recommended.rules, // Рекомендуемые правила TypeScript.
      "@typescript-eslint/no-explicit-any": "warn", // any допустим, но отмечается предупреждением.
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }, // _arg/_value считаются намеренно неиспользуемыми.
      ],
      "@typescript-eslint/no-this-alias": "off", // Для throttle сохраняем контекст вызова.
    },
  },
  // Vue SFC: vue-eslint-parser разбирает template, вложенный parser — script.
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tsParser,
        ecmaVersion: "latest",
        sourceType: "module",
        extraFileExtensions: [".vue"],
      },
    },
    plugins: { "@typescript-eslint": tsPlugin, vue: vuePlugin },
    rules: {
      ...tsPlugin.configs.recommended.rules,
      ...vuePlugin.configs["flat/recommended"].rules, // Рекомендации для template и компонентов Vue.
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "vue/multi-word-component-names": "off", // Разрешает имена страниц вроде Home.vue.
    },
  },
  // Node globals нужны только для конфигурационных файлов.
  {
    files: ["*.{js,cjs,mjs}"],
    languageOptions: {
      globals: { require: "readonly", module: "readonly", __dirname: "readonly", process: "readonly" },
    },
  },
];
