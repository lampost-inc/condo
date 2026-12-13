/**
 * The site the admin is working on. Chosen with ?site=<id> in the URL so it
 * carries across the admin pages; falls back to the first site the user can see.
 */
import { useRouter } from 'next/router'
import { useCallback, useMemo } from 'react'

import factoryTerms from '@gate/domains/gate/terms/factory.json'
import societyTerms from '@gate/domains/gate/terms/society.json'

import { Site } from './clientSchema'

export type Terms = typeof societyTerms

export function termsFor (siteType?: string | null): Terms {
    return siteType === 'factory' ? factoryTerms : societyTerms
}

export function useAdminSite () {
    const router = useRouter()
    const { objs: sites, loading, error, refetch } = Site.useAllObjects({ sortBy: ['name_ASC'] })
    const requestedId = typeof router.query.site === 'string' ? router.query.site : null

    const site = useMemo(() => {
        if (!sites || sites.length === 0) return null
        return sites.find(item => item.id === requestedId) || sites[0]
    }, [sites, requestedId])

    const selectSite = useCallback((siteId: string) => {
        router.replace({ pathname: router.pathname, query: { ...router.query, site: siteId } }, undefined, { shallow: true })
    }, [router])

    /** Builds an admin link that keeps the selected site. */
    const linkTo = useCallback((path: string) => site ? `${path}?site=${encodeURIComponent(site.id)}` : path, [site])

    return {
        sites: sites || [],
        site,
        siteId: site ? site.id : null,
        isFactory: site ? site.siteType === 'factory' : false,
        terms: termsFor(site ? site.siteType : null),
        loading,
        error,
        refetch,
        selectSite,
        linkTo,
    }
}
