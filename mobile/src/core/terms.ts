// Words on screen come from the terminology pack of the site's type
// (contracts/terms/*.json): "Flat" in a society, "Department" in a factory.
// Never hard-code those nouns in a screen; use useTerms().

import { useMemo } from 'react'

import factory from '../../../contracts/terms/factory.json'
import society from '../../../contracts/terms/society.json'

import { useSiteContext } from './session'
import type { SiteType } from './types'

export type Terms = typeof society
export type TermKey = keyof Terms

const PACKS: Record<SiteType, Terms> = { society, factory: factory as Terms }

export function termsFor (siteType: SiteType | null | undefined): Terms {
    return PACKS[siteType ?? 'society'] ?? society
}

/** Fill {placeholders} in a template. Unknown keys are left as they are. */
export function fill (template: string, params: Record<string, string | number | undefined | null>): string {
    return template.replace(/\{(\w+)\}/g, (m, key: string) => {
        const v = params[key]
        return v === undefined || v === null ? m : String(v)
    })
}

export interface UseTerms {
    terms: Terms
    siteType: SiteType
    /** A term, e.g. t('hostLocation') -> 'Flat'. */
    t: (key: TermKey) => string
    /** Lower-case form for use inside sentences. */
    tl: (key: TermKey) => string
}

export function useTerms (siteTypeOverride?: SiteType): UseTerms {
    const { siteType: sessionSiteType } = useSiteContext()
    const siteType = siteTypeOverride ?? sessionSiteType ?? 'society'
    return useMemo(() => {
        const terms = termsFor(siteType)
        return {
            terms,
            siteType,
            t: (key: TermKey) => terms[key],
            tl: (key: TermKey) => terms[key].toLowerCase(),
        }
    }, [siteType])
}
