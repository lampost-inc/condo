// Live tests use the mock server's readable ids ('gate-main', 'hl-A-101', ...). Against the
// real Gate service, `node apps/gate/bin/seed.js contract` writes a map from those ids to the
// real UUIDs (contracts/CHANGES-2.0.md); point SEED_IDS at it and sid() translates.
import fs from 'fs'

let map: Record<string, string> | null = null

export function sid (readable: string): string {
    if (map === null) {
        const file = process.env.SEED_IDS
        map = file ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}
    }
    return map![readable] ?? readable
}

/** True when the tests run against the real Gate service (no mock-only /__control routes). */
export const REAL_GATE = Boolean(process.env.SEED_IDS)
