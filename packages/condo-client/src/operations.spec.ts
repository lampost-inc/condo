import { checkAgainstCondo, getCondoSchema } from './__fixtures__/condoSchema'
import * as operations from './operations'

const hasSchema = Boolean(getCondoSchema())
const maybe = hasSchema ? describe : describe.skip

maybe('operations match Condo schema', () => {
    for (const [name, doc] of Object.entries(operations)) {
        it(`${name} is valid against apps/condo/schema.graphql`, () => {
            expect(checkAgainstCondo(doc as string)).toEqual([])
        })
    }
})
