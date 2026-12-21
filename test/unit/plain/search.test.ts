import { describe, expect, test } from 'vitest'
import { createClient } from '../../../lib/index'
import type { SearchQueryProps, SearchResponseProps } from '../../../lib/export-types'
import setupRestAdapter from '../adapters/REST/helpers/setupRestAdapter'

const organizationId = 'mock-org-id'

const payload: SearchQueryProps = {
  query: 'summer campaign',
  filters: {
    Entry: {
      environment: { equals: 'crn:contentful:::content:spaces/mock-space-id/environments/master' },
    },
  },
}

const response: SearchResponseProps = {
  sys: { type: 'Array' },
  items: [],
  pages: {},
}

describe('Search', () => {
  test('query', async () => {
    const { httpMock, adapterMock } = setupRestAdapter(Promise.resolve({ data: response }))
    const plainClient = createClient({ apiAdapter: adapterMock }, { type: 'plain' })

    const result = await plainClient.search.query({ organizationId }, payload)

    expect(result).toEqual(response)
    expect(httpMock.post.mock.calls[0][0]).toBe(`/organizations/${organizationId}/search`)
    expect(httpMock.post.mock.calls[0][1]).toEqual(payload)
    expect(httpMock.post.mock.calls[0][2].headers['x-contentful-enable-alpha-feature']).toBe(
      'search-api',
    )
  })

  test('query takes the organization from the client defaults', async () => {
    const { httpMock, adapterMock } = setupRestAdapter(Promise.resolve({ data: response }))
    const plainClient = createClient(
      { apiAdapter: adapterMock },
      { type: 'plain', defaults: { organizationId } },
    )

    await plainClient.search.query({}, payload)

    expect(httpMock.post.mock.calls[0][0]).toBe(`/organizations/${organizationId}/search`)
  })

  test('query prefers an explicit organization over the default', async () => {
    const { httpMock, adapterMock } = setupRestAdapter(Promise.resolve({ data: response }))
    const plainClient = createClient(
      { apiAdapter: adapterMock },
      { type: 'plain', defaults: { organizationId } },
    )

    await plainClient.search.query({ organizationId: 'other-org-id' }, payload)

    expect(httpMock.post.mock.calls[0][0]).toBe('/organizations/other-org-id/search')
  })

  test('query passes caller headers', async () => {
    const { httpMock, adapterMock } = setupRestAdapter(Promise.resolve({ data: response }))
    const plainClient = createClient({ apiAdapter: adapterMock }, { type: 'plain' })

    await plainClient.search.query({ organizationId }, payload, { 'x-custom-header': 'custom' })

    const headers = httpMock.post.mock.calls[0][2].headers
    expect(headers['x-custom-header']).toBe('custom')
    expect(headers['x-contentful-enable-alpha-feature']).toBe('search-api')
  })
})
