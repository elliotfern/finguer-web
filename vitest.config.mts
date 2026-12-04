import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        include: ['tests/Frontend/**/*.test.ts'],
        environment: 'node',
        clearMocks: true,
        restoreMocks: true,
        mockReset: true,
    },
});
