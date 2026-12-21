import type { RawAxiosRequestHeaders } from 'axios'
import type { GetOrganizationParams } from '../../common-types'
import type { SearchQueryProps, SearchResponseProps } from '../../entities/search'
import type { OptionalDefaults } from '../wrappers/wrap'

export type SearchPlainClientAPI = {
  /**
   * Searches the entries of an organization by text, narrowed by filters (Closed Beta).
   *
   * Experimental: available only to organizations onboarded to the Search Closed Beta, and subject to
   * breaking changes without notice, also in minor releases. Sends the
   * `x-contentful-enable-alpha-feature: search-api` header. If you pass your own
   * `x-contentful-enable-alpha-feature` header, it replaces this one and must list `search-api`.
   *
   * Not the same as `semanticSearch`, which searches one environment through the semantic service.
   *
   * Pagination: `pages.next` is only present on a full page. To get the next page, send the same
   * `query` and `filters` with `pageToken: pages.next`; `topK` and `includeEntities` may change.
   * Page tokens expire one hour after they are issued.
   *
   * @param params the organization to search
   * @param payload the query, the filters and the page options
   * @param headers optional headers for the request
   * @returns a page of hits, ordered by relevance, with the entries in `includes.Entry` when
   * `includeEntities` is `true`
   * @throws if the request fails. The error's `name` is the error id:
   * `NotFound` (404) when the organization is not onboarded,
   * `SearchNotAvailable` (409) while the organization's index is still being built,
   * `BadRequest` (400) for an invalid request,
   * `UnsupportedFilter` (400) for a filter the organization's index cannot serve,
   * `InvalidPageToken` (400) for an expired page token or one that does not match the request or caller,
   * `AccessDenied` (403) when the caller has no search access in the organization.
   * @example
   * ```javascript
   * const body = {
   *   query: 'summer campaign',
   *   filters: {
   *     Entry: {
   *       environment: {
   *         equals: 'crn:contentful:::content:spaces/<space_id>/environments/master',
   *       },
   *     },
   *   },
   *   includeEntities: true,
   * }
   * const page = await client.search.query({ organizationId: '<organization_id>' }, body)
   * if (page.pages.next) {
   *   const nextPage = await client.search.query(
   *     { organizationId: '<organization_id>' },
   *     { ...body, pageToken: page.pages.next },
   *   )
   * }
   * ```
   */
  query(
    params: OptionalDefaults<GetOrganizationParams>,
    payload: SearchQueryProps,
    headers?: Partial<RawAxiosRequestHeaders>,
  ): Promise<SearchResponseProps>
}
