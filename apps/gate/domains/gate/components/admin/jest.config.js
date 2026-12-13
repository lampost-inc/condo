// Node-only config for the admin helper specs (the app's 'main' jest project
// expects jsdom, which isn't installed). Run:
//   yarn jest -c apps/gate/domains/gate/components/admin/jest.config.js
module.exports = {
    rootDir: __dirname,
    testEnvironment: 'node',
    testMatch: ['<rootDir>/**/*.spec.ts'],
    transform: {
        '^.+\\.tsx?$': ['ts-jest', { tsconfig: { esModuleInterop: true, module: 'commonjs', target: 'ES2019', isolatedModules: true } }],
    },
}
