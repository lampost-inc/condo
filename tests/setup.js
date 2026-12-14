import { afterEach } from 'vitest'

import { cancelLeftoverVisits } from './contract/helpers.js'

afterEach(async () => {
    await cancelLeftoverVisits()
})
