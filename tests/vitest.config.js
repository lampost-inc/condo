import { defineConfig } from 'vitest/config'

// Against the real service (GATE_URL), test files share one database and its worker escalates
// pending visits on a timer: run files one at a time and allow for the worker's waits.
const real = !!process.env.GATE_URL

export default defineConfig({
    test: {
        setupFiles: ['./setup.js'],
        fileParallelism: !real,
        testTimeout: real ? 60000 : 5000,
        hookTimeout: real ? 60000 : 10000,
    },
})
