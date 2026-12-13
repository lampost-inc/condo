module.exports = {
    projects: [
        {
            // Keystone schema tests: real database, fake HTTP client (TESTS_FAKE_CLIENT_MODE)
            testRunner: 'jasmine2',
            displayName: 'schema',
            testEnvironment: 'node',
            testMatch: [`${__dirname}/schema/**/*.test.js`, `${__dirname}/domains/**/schema/*.test.js`],
            setupFilesAfterEnv: [`${__dirname}/jest.setupTest.js`],
        },
        {
            // Unit specs (W2's realtime, push and tasks, and any other *.spec.js): node, no database
            testRunner: 'jasmine2',
            displayName: 'main',
            testEnvironment: 'node',
            testMatch: [`${__dirname}/domains/**/*.spec.js`],
            testPathIgnorePatterns: ['/node_modules/', '/.next/', '/dist/', '/.kmigrator/'],
            setupFilesAfterEnv: [`${__dirname}/jest.setupSpec.js`],
        },
        {
            // TypeScript helper specs for the admin screens (W7)
            displayName: 'admin',
            testEnvironment: 'node',
            testMatch: [`${__dirname}/domains/**/*.spec.ts`],
            transform: {
                '^.+\\.tsx?$': ['ts-jest', { tsconfig: { esModuleInterop: true, module: 'commonjs', target: 'ES2019', isolatedModules: true } }],
            },
        },
        {
            // Page and component specs that need a DOM
            displayName: 'pages',
            testEnvironment: 'jsdom',
            testMatch: [`${__dirname}/pages/**/*.spec.{ts,tsx}`, `${__dirname}/domains/**/*.spec.tsx`],
            transform: {
                '^.+\\.tsx?$': ['ts-jest', { tsconfig: { esModuleInterop: true, module: 'commonjs', target: 'ES2019', jsx: 'react-jsx', isolatedModules: true } }],
            },
        },
    ],
}
