import { includeIgnoreFile } from '@eslint/compat'
import js from '@eslint/js'
import tsPlugin from '@typescript-eslint/eslint-plugin'
import tsParser from '@typescript-eslint/parser'
import prettierConfig from 'eslint-config-prettier'
import prettierPlugin from 'eslint-plugin-prettier'
import reactPlugin from 'eslint-plugin-react'
import globals from 'globals'
import { fileURLToPath } from 'url'

const gitignorePath = fileURLToPath(new URL('.gitignore', import.meta.url))

export default [
  includeIgnoreFile(gitignorePath, 'Imported .gitignore patterns'),
  {
    files: ['src/**/*.{js,jsx,ts,tsx,mjs}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: {
        ...globals.browser,
        ...globals.es2021,
        ...globals.node,
      },
      parser: tsParser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      sourceType: `module`,
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      prettier: prettierPlugin,
      react: reactPlugin,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...tsPlugin.configs.recommended.rules,
      ...reactPlugin.configs.recommended.rules,
      ...prettierConfig.rules,
      '@typescript-eslint/no-undef': 'off',
      '@typescript-eslint/no-unused-vars': [
        `error`,
        {
          argsIgnorePattern: `^_`,
          caughtErrorsIgnorePattern: `^_`,
          destructuredArrayIgnorePattern: `^_`,
          varsIgnorePattern: `^_`,
        },
      ],
      'no-undef': `off`,
      'prettier/prettier': `error`,
      'react/jsx-uses-react': `off`,
      'react/react-in-jsx-scope': `off`,
    },
    settings: {
      react: {
        version: `detect`,
      },
    },
  },
]
