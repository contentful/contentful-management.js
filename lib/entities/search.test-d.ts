import { describe, expectTypeOf, it } from 'vitest'
import type {
  EntryProps,
  ResourceLink,
  SearchEntryFilters,
  SearchErrorId,
  SearchQueryProps,
  SearchResponseProps,
  SearchResultItemProps,
} from '../index'
import { SEARCH_API_ALPHA_FEATURE } from '../index'

const environment = 'crn:contentful:::content:spaces/s1abc/environments/master'

describe('Search types', () => {
  it('accepts a request with every served Entry filter', () => {
    const request = {
      query: 'summer campaign landing page',
      filters: {
        Entry: {
          environment: {
            in: [environment, 'crn:contentful:::content:spaces/s3def/environments/staging'],
          },
          contentType: {
            in: [
              'crn:contentful:::content:spaces/s1abc/environments/master/content_types/landingPage',
            ],
          },
          createdBy: { equals: '5fGh7jKl9mNp' },
          createdAt: { range: { gte: '2026-01-01T00:00:00Z', lte: '2026-06-30T23:59:59Z' } },
          tags: { in: ['crn:contentful:::content:spaces/s1abc/environments/master/tags/summer'] },
          concepts: { all: ['crn:contentful:::content:concepts/c1'] },
        },
      },
      topK: 20,
      includeEntities: true,
    }
    expectTypeOf(request).toExtend<SearchQueryProps>()
  })

  it('accepts a follow-up page with defaults left out', () => {
    expectTypeOf({
      query: 'summer campaign',
      filters: { Entry: { environment: { equals: environment } } },
      pageToken: 'b9f6c1de-3c43-4f0e-9a51-2a8f7c0d1e22',
    }).toExtend<SearchQueryProps>()
  })

  it('accepts a range with one bound', () => {
    expectTypeOf({ range: { gte: '2026-01-01T00:00:00Z' } }).toExtend<
      NonNullable<SearchEntryFilters['createdAt']>
    >()
    expectTypeOf({ range: { lte: '2026-01-01T00:00:00Z' } }).toExtend<
      NonNullable<SearchEntryFilters['createdAt']>
    >()
  })

  it('rejects a range with neither bound', () => {
    expectTypeOf({ range: {} }).not.toExtend<NonNullable<SearchEntryFilters['createdAt']>>()
  })

  it('rejects two operators on one filter', () => {
    expectTypeOf({ equals: environment, in: [environment] }).not.toExtend<
      SearchEntryFilters['environment']
    >()
    expectTypeOf({ in: ['a'], all: ['b'] }).not.toExtend<NonNullable<SearchEntryFilters['tags']>>()
  })

  it('requires the environment filter and the Entry group', () => {
    expectTypeOf({ createdBy: { equals: 'u1' } }).not.toExtend<SearchEntryFilters>()
    expectTypeOf({ query: 'q', filters: {} }).not.toExtend<SearchQueryProps>()
  })

  it('has no filters the API does not serve', () => {
    expectTypeOf<SearchEntryFilters>().not.toHaveProperty('status')
    expectTypeOf<SearchEntryFilters>().not.toHaveProperty('updatedAt')
    expectTypeOf<SearchEntryFilters>().not.toHaveProperty('publishedAt')
    expectTypeOf<SearchQueryProps['filters']>().not.toHaveProperty('Asset')
    expectTypeOf<SearchQueryProps['filters']>().not.toHaveProperty('ContentType')
  })

  it('types the response', () => {
    expectTypeOf<SearchResultItemProps['sys']['entity']>().toEqualTypeOf<ResourceLink<'Entry'>>()
    expectTypeOf<NonNullable<SearchResponseProps['includes']>['Entry']>().toEqualTypeOf<
      EntryProps[] | undefined
    >()
    expectTypeOf<SearchResponseProps['pages']['next']>().toEqualTypeOf<string | undefined>()
  })

  it('exports the error ids and the alpha feature identifier', () => {
    expectTypeOf<SearchErrorId>().toEqualTypeOf<
      'UnsupportedFilter' | 'InvalidPageToken' | 'SearchNotAvailable'
    >()
    expectTypeOf(SEARCH_API_ALPHA_FEATURE).toEqualTypeOf<'search-api'>()
  })
})
