import pluginJs from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
    {
        ignores: ['dist/**', 'node_modules/**', 'public/dist/**', 'vendor/**'],
    },

    {
        files: ['webpack.config.js'],
        languageOptions: {
            globals: globals.node,
        },
    },

    {
        files: ['**/*.{js,mjs}'],
        ...pluginJs.configs.recommended,
        languageOptions: {
            globals: globals.browser,
        },
    },

    {
        files: ['**/*.ts'],
        languageOptions: {
            globals: globals.browser,
        },
    },

    ...tseslint.configs.recommended,

    {
        files: ['**/*.cjs'],
        languageOptions: {
            globals: globals.node,
        },
        rules: {
            '@typescript-eslint/no-require-imports': 'off',
        },
    }
);
