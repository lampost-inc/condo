/**
 * pilotMetrics (contracts/CHANGES-2.1.md section 2), for site admins.
 */
import { gql } from 'graphql-tag'

export const PILOT_METRICS_QUERY = gql`
    query getPilotMetrics ($siteId: ID!, $from: String!, $to: String!) {
        metrics: pilotMetrics(siteId: $siteId, from: $from, to: $to) {
            siteId
            from
            to
            visitsTotal
            visitsByPurpose
            visitsByOutcome
            approvalResponseP50Sec
            approvalResponseP90Sec
            decidedWithinTimeoutShare
            noResponseShare
            passEntries
            regularVisitorEntries
            deliveriesLogged
            deliveriesCollected
            hostsTotal
            hostsSignedIn
            activeGuardDevices
            entriesByDay
        }
    }
`
