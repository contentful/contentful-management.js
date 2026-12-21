import type { RawAxiosRequestHeaders } from 'axios'
import type { AxiosInstance } from 'contentful-sdk-core'
import type { GetOrganizationParams } from '../../../common-types'
import type { SearchQueryProps, SearchResponseProps } from '../../../entities/search'
import { SEARCH_API_ALPHA_FEATURE } from '../../../entities/search'
import type { RestEndpoint } from '../types'
import * as raw from './raw'

const SearchAlphaHeaders = {
  'x-contentful-enable-alpha-feature': SEARCH_API_ALPHA_FEATURE,
}

export const query: RestEndpoint<'Search', 'query'> = (
  http: AxiosInstance,
  params: GetOrganizationParams,
  data: SearchQueryProps,
  headers?: RawAxiosRequestHeaders,
) => {
  return raw.post<SearchResponseProps>(
    http,
    `/organizations/${params.organizationId}/search`,
    data,
    {
      headers: {
        ...SearchAlphaHeaders,
        ...headers,
      },
    },
  )
}
