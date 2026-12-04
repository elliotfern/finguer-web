import pluginJs from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
    {
        ignores: ['dist/**', 'node_modules/**', 'public/dist/**', 'vendor/**'],
    },

    {
        files: ['**/*.{js,mjs}'],
        languageOptions: {
            globals: globals.browser,
        },
        ...pluginJs.configs.recommended,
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
