import { describe, expect, test } from 'vitest'
import type { SearchQueryProps, SearchResponseProps } from '../../../../../lib/export-types'
import setupRestAdapter from '../helpers/setupRestAdapter'

const environment = 'crn:contentful:::content:spaces/space-id/environments/master'

const payload: SearchQueryProps = {
  query: 'summer campaign',
  filters: {
    Entry: {
      environment: { equals: environment },
      createdAt: { range: { gte: '2026-01-01T00:00:00Z' } },
    },
  },
  topK: 20,
  includeEntities: true,
}

const response: SearchResponseProps = {
  sys: { type: 'Array' },
  items: [
    {
      sys: {
        type: 'SearchResult',
        organization: { sys: { type: 'Link', linkType: 'Organization', id: 'org-id' } },
        entity: {
          sys: { type: 'ResourceLink', linkType: 'Entry', urn: `${environment}/entries/entry-id` },
        },
        indexedAt: '2026-03-02T09:15:00.000Z',
        indexedVersion: 14,
      },
    },
  ],
  pages: { next: 'b9f6c1de-3c43-4f0e-9a51-2a8f7c0d1e22' },
}

describe('Search', () => {
  test('query posts the payload to the organization search with the alpha header', async () => {
    const { httpMock, adapterMock } = setupRestAdapter(Promise.resolve({}))
    httpMock.post.mockReturnValue(Promise.resolve({ data: response }))

    const result = await adapterMock.makeRequest({
      entityType: 'Search',
      action: 'query',
      userAgent: 'mocked',
      params: { organizationId: 'org-id' },
      payload,
    })

    expect(result).to.eql(response)
    expect(httpMock.post.mock.calls[0][0]).to.eql('/organizations/org-id/search')
    expect(httpMock.post.mock.calls[0][1]).to.eql(payload)
    expect(httpMock.post.mock.calls[0][2].headers['x-contentful-enable-alpha-feature']).to.eql(
      'search-api',
    )
  })

  test('query merges caller headers', async () => {
    const { httpMock, adapterMock } = setupRestAdapter(Promise.resolve({}))
    httpMock.post.mockReturnValue(Promise.resolve({ data: response }))

    await adapterMock.makeRequest({
      entityType: 'Search',
      action: 'query',
      userAgent: 'mocked',
      params: { organizationId: 'org-id' },
      payload,
      headers: { 'x-custom-header': 'custom' },
    })

    const headers = httpMock.post.mock.calls[0][2].headers
    expect(headers['x-custom-header']).to.eql('custom')
    expect(headers['x-contentful-enable-alpha-feature']).to.eql('search-api')
  })

  test('a caller alpha header replaces the default one', async () => {
    const { httpMock, adapterMock } = setupRestAdapter(Promise.resolve({}))
    httpMock.post.mockReturnValue(Promise.resolve({ data: response }))

    await adapterMock.makeRequest({
      entityType: 'Search',
      action: 'query',
      userAgent: 'mocked',
      params: { organizationId: 'org-id' },
      payload,
      headers: { 'x-contentful-enable-alpha-feature': 'agents-api,search-api' },
    })

    expect(httpMock.post.mock.calls[0][2].headers['x-contentful-enable-alpha-feature']).to.eql(
      'agents-api,search-api',
    )
  })

  test('a search error is thrown with its error id as name', async () => {
    const { httpMock, adapterMock } = setupRestAdapter(Promise.resolve({}))
    httpMock.post.mockReturnValue(
      Promise.reject({
        config: { url: '/organizations/org-id/search', method: 'post', headers: {} },
        response: {
          status: 409,
          statusText: 'Conflict',
          data: {
            sys: { type: 'Error', id: 'SearchNotAvailable' },
            message: 'Search is not available yet',
            requestId: 'request-id',
          },
        },
      }),
    )

    const error = await adapterMock
      .makeRequest({
        entityType: 'Search',
        action: 'query',
        userAgent: 'mocked',
        params: { organizationId: 'org-id' },
        payload,
      })
      .catch((e) => e)

    expect(error).toBeInstanceOf(Error)
    expect(error.name).to.eql('SearchNotAvailable')
    expect(JSON.parse(error.message).status).to.eql(409)
  })
})
