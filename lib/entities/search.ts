// Types of the Closed Beta Search API, `POST /organizations/:organizationId/search`.
//
// Experimental: the Search API is available only to organizations onboarded to the Search Closed Beta,
// and these types are subject to breaking changes without notice, also in minor releases.
import type { Link, ResourceLink, XOR } from '../common-types'
import type { EntryProps } from './entry'

/**
 * The identifier of the Search feature in the `x-contentful-enable-alpha-feature` header.
 * The SDK sends it on every search request. If you pass your own `x-contentful-enable-alpha-feature`
 * header, it replaces the SDK's, so it must list this identifier (comma-separated, e.g. `agents-api,search-api`).
 */
export const SEARCH_API_ALPHA_FEATURE = 'search-api' as const

/**
 * `crn:contentful:::content:spaces/<spaceId>/environments/<environment id or alias>`
 */
export type SearchEnvironmentCrn = string

/**
 * `crn:contentful:::content:spaces/<spaceId>/environments/<environment id or alias>/content_types/<contentTypeId>`
 */
export type SearchContentTypeCrn = string

/**
 * `crn:contentful:::content:spaces/<spaceId>/environments/<environment id or alias>/tags/<tagId>`
 */
export type SearchTagCrn = string

/**
 * A concept CRN. It ends in `concepts/<conceptId>` and has no environment segment.
 */
export type SearchConceptCrn = string

/**
 * Filter on a single-valued field. Exactly one operator:
 * - `equals`: the field has this value.
 * - `in`: the field has one of these values. At most 100 values; an empty list matches nothing.
 */
export type SearchScalarFilter<T> = XOR<{ equals: T }, { in: T[] }>

/**
 * Filter on a list field. Exactly one operator, at most 100 values:
 * - `in`: the list contains at least one of these values. An empty list matches nothing.
 * - `all`: the list contains every one of these values. Needs at least one value.
 */
export type SearchListFilter<T> = XOR<{ in: T[] }, { all: T[] }>

/**
 * Filter on a timestamp. Bounds are inclusive ISO 8601 UTC datetimes (e.g. `2026-01-01T00:00:00Z`).
 * At least one bound is required, and `gte` must not be after `lte`.
 */
export type SearchDateRangeFilter = {
  range: { gte: string; lte?: string } | { gte?: string; lte: string }
}

/**
 * Filters for entries. Filters are combined with AND.
 */
export type SearchEntryFilters = {
  /**
   * Required. The environments to search. Unknown or inaccessible environments are ignored, so the result
   * can be empty. `in` needs at least one value.
   */
  environment: SearchScalarFilter<SearchEnvironmentCrn>
  contentType?: SearchScalarFilter<SearchContentTypeCrn>
  /** User ids. */
  createdBy?: SearchScalarFilter<string>
  createdAt?: SearchDateRangeFilter
  tags?: SearchListFilter<SearchTagCrn>
  concepts?: SearchListFilter<SearchConceptCrn>
}

/**
 * The filters of a search, grouped by entity type. Only entries are searchable in the Closed Beta.
 */
export type SearchFilters = {
  Entry: SearchEntryFilters
}

/**
 * The body of a search request.
 */
export type SearchQueryProps = {
  /** The text to search for. 1 to 1000 characters after trimming. */
  query: string
  filters: SearchFilters
  /** The page size, 1 to 100. Default 10. */
  topK?: number
  /** When `true`, the response has the full entries in `includes.Entry`. Default `false`. */
  includeEntities?: boolean
  /**
   * `pages.next` of the previous response. Send it with the same `query` and `filters`; `topK` and
   * `includeEntities` may change. Tokens expire one hour after they are issued.
   */
  pageToken?: string
}

/**
 * One search hit.
 */
export type SearchResultItemProps = {
  sys: {
    type: 'SearchResult'
    organization: Link<'Organization'>
    /**
     * The entry. `urn` is its CRN, with the environment in the form the request used (id or alias).
     * Resolve it against `includes.Entry` by space, environment and id.
     */
    entity: ResourceLink<'Entry'>
    /** When the entry was indexed. */
    indexedAt: string
    /**
     * The entry version that was indexed. Lower than the entry's `sys.version` means the hit may be stale:
     * the current entry may no longer match the query or the filters.
     */
    indexedVersion: number
  }
}

/**
 * A page of search results.
 */
export type SearchResponseProps = {
  sys: { type: 'Array' }
  /** The hits, ordered by relevance. There is no score and no total. Every item is accessible to the caller. */
  items: SearchResultItemProps[]
  /**
   * Only when the request sets `includeEntities: true`. Each entry of `items` appears once, as the full CMA
   * entry at its current version.
   */
  includes?: {
    Entry?: EntryProps[]
  }
  pages: {
    /** Only present on a full page. A shorter page is the last one. */
    next?: string
  }
}

/**
 * Error ids (the `name` of the thrown error) specific to the Search API, in addition to the common
 * `BadRequest`, `AccessTokenInvalid`, `AccessDenied` and `NotFound` (the organization is not onboarded).
 * - `UnsupportedFilter` (400): a filter the organization's index cannot serve.
 * - `InvalidPageToken` (400): the page token is invalid, expired, or does not match the request or caller.
 * - `SearchNotAvailable` (409): search is enabled for the organization, but its index is not ready yet.
 */
export type SearchErrorId = 'UnsupportedFilter' | 'InvalidPageToken' | 'SearchNotAvailable'
