import type { RawAxiosRequestHeaders } from 'axios'
import type { AxiosInstance } from 'contentful-sdk-core'
import { copy } from 'fast-copy'
import type { SetOptional } from 'type-fest'
import type {
  OpPatch,
  CollectionProp,
  CreateReleaseEntryParams,
  CreateWithIdReleaseEntryParams,
  CursorPaginatedCollectionProp,
  GetManyReleaseEntryParams,
  GetReleaseEntryParams,
  GetSpaceEnvironmentParams,
  KeyValueMap,
  PatchReleaseEntryParams,
  QueryParams,
  UpdateReleaseEntryParams,
  QueryWithCursorPaginationParams,
} from '../../../common-types'
import type { CreateEntryProps, EntryProps, EntryReferenceProps } from '../../../entities/entry'
import type { RestEndpoint } from '../types'
import { normalizeCursorPaginationResponse } from '../../../common-utils'
import * as raw from './raw'
import * as releaseEntry from './release-entry'
import { normalizeSelect } from './utils'

export const get: RestEndpoint<'Entry', 'get'> = <T extends KeyValueMap = KeyValueMap>(
  http: AxiosInstance,
  params: GetSpaceEnvironmentParams & { entryId: string; releaseId?: string } & QueryParams,
  rawData?: unknown,
  headers?: RawAxiosRequestHeaders,
) => {
  if (params.releaseId) {
    return releaseEntry.get(http, params as GetReleaseEntryParams)
  }

  return raw.get<EntryProps<T>>(
    http,
    `/spaces/${params.spaceId}/environments/${params.environmentId}/entries/${params.entryId}`,
    {
      params: normalizeSelect(params.query),
      headers: { ...headers },
    },
  )
}

export const getPublished: RestEndpoint<'Entry', 'getPublished'> = <
  T extends KeyValueMap = KeyValueMap,
>(
  http: AxiosInstance,
  params: GetSpaceEnvironmentParams & QueryParams,
  rawData?: unknown,
  headers?: RawAxiosRequestHeaders,
) => {
  return raw.get<CollectionProp<EntryProps<T>>>(
    http,
    `/spaces/${params.spaceId}/environments/${params.environmentId}/public/entries`,
    {
      params: normalizeSelect(params.query),
      headers: { ...headers },
    },
  )
}

export const getPublishedWithCursor: RestEndpoint<'Entry', 'getPublishedWithCursor'> = <
  T extends KeyValueMap = KeyValueMap,
>(
  http: AxiosInstance,
  params: GetSpaceEnvironmentParams & QueryWithCursorPaginationParams,
  rawData?: unknown,
  headers?: RawAxiosRequestHeaders,
) => {
  return raw
    .get<CursorPaginatedCollectionProp<EntryProps<T>>>(
      http,
      `/spaces/${params.spaceId}/environments/${params.environmentId}/public/entries`,
      {
        params: { ...normalizeSelect(params.query), cursor: true },
        headers: { ...headers },
      },
    )
    .then(normalizeCursorPaginationResponse)
}

export const getMany: RestEndpoint<'Entry', 'getMany'> = <T extends KeyValueMap = KeyValueMap>(
  http: AxiosInstance,
  params: GetSpaceEnvironmentParams & QueryParams & { releaseId?: string },
  rawData?: unknown,
  headers?: RawAxiosRequestHeaders,
) => {
  if (params.releaseId) {
    return releaseEntry.getMany(http, params as GetManyReleaseEntryParams)
  }

  return raw.get<CollectionProp<EntryProps<T>>>(
    http,
    `/spaces/${params.spaceId}/environments/${params.environmentId}/entries`,
    {
      params: normalizeSelect(params.query),
      headers: { ...headers },
    },
  )
}

export const getManyWithCursor: RestEndpoint<'Entry', 'getManyWithCursor'> = <
  T extends KeyValueMap = KeyValueMap,
>(
  http: AxiosInstance,
  params: GetSpaceEnvironmentParams & QueryWithCursorPaginationParams & { releaseId?: string },
  rawData?: unknown,
  headers?: RawAxiosRequestHeaders,
) => {
  if (params.releaseId) {
    throw new Error('getManyWithCursor is not supported for release-scoped entries')
  }

  return raw
    .get<CursorPaginatedCollectionProp<EntryProps<T>>>(
      http,
      `/spaces/${params.spaceId}/environments/${params.environmentId}/entries`,
      {
        params: { ...params.query, cursor: true },
        headers: { ...headers },
      },
    )
    .then(normalizeCursorPaginationResponse)
}

export const patch: RestEndpoint<'Entry', 'patch'> = <T extends KeyValueMap = KeyValueMap>(
  http: AxiosInstance,
  params: GetSpaceEnvironmentParams & { entryId: string; version: number; releaseId?: string },
  data: OpPatch[],
  headers?: RawAxiosRequestHeaders,
) => {
  if (params.releaseId) {
    return releaseEntry.patch(http, params as PatchReleaseEntryParams, data, headers ?? {})
  }

  return raw.patch<EntryProps<T>>(
    http,
    `/spaces/${params.spaceId}/environments/${params.environmentId}/entries/${params.entryId}`,
    data,
    {
      headers: {
        'X-Contentful-Version': params.version,
        'Content-Type': 'application/json-patch+json',
        ...headers,
      },
    },
  )
}

export const update: RestEndpoint<'Entry', 'update'> = <T extends KeyValueMap = KeyValueMap>(
  http: AxiosInstance,
  params: GetSpaceEnvironmentParams & { entryId: string; releaseId?: string },
  rawData: EntryProps<T>,
  headers?: RawAxiosRequestHeaders,
) => {
  if (params.releaseId) {
    return releaseEntry.update(http, params as UpdateReleaseEntryParams, rawData, headers ?? {})
  }

  const data: SetOptional<typeof rawData, 'sys'> = copy(rawData)
  delete data.sys
  return raw.put<EntryProps<T>>(
    http,
    `/spaces/${params.spaceId}/environments/${params.environmentId}/entries/${params.entryId}`,
    data,
    {
      headers: {
        'X-Contentful-Version': rawData.sys.version ?? 0,
        ...headers,
      },
    },
  )
}

export const del: RestEndpoint<'Entry', 'delete'> = (
  http: AxiosInstance,
  params: GetSpaceEnvironmentParams & { entryId: string },
) => {
  return raw.del(
    http,
    `/spaces/${params.spaceId}/environments/${params.environmentId}/entries/${params.entryId}`,
  )
}

export const publish: RestEndpoint<'Entry', 'publish'> = <T extends KeyValueMap = KeyValueMap>(
  http: AxiosInstance,
  params: GetSpaceEnvironmentParams & { entryId: string; locales?: string[] },
  rawData: EntryProps<T>,
) => {
  const payload = params.locales?.length ? { add: { fields: { '*': params.locales } } } : null

  return raw.put<EntryProps<T>>(
    http,
    `/spaces/${params.spaceId}/environments/${params.environmentId}/entries/${params.entryId}/published`,
    payload,
    {
      headers: {
        'X-Contentful-Version': rawData.sys.version,
      },
    },
  )
}

export const unpublish: RestEndpoint<'Entry', 'unpublish'> = <T extends KeyValueMap = KeyValueMap>(
  http: AxiosInstance,
  params: GetSpaceEnvironmentParams & { entryId: string; locales?: string[] },
  rawData?: EntryProps<T>,
) => {
  if (params.locales?.length) {
    const payload = { remove: { fields: { '*': params.locales } } }
    return raw.put<EntryProps<T>>(
      http,
      `/spaces/${params.spaceId}/environments/${params.environmentId}/entries/${params.entryId}/published`,
      payload,
      {
        headers: {
          'X-Contentful-Version': rawData?.sys.version,
        },
      },
    )
  } else {
    return raw.del<EntryProps<T>>(
      http,
      `/spaces/${params.spaceId}/environments/${params.environmentId}/entries/${params.entryId}/published`,
    )
  }
}

export const archive: RestEndpoint<'Entry', 'archive'> = <T extends KeyValueMap = KeyValueMap>(
  http: AxiosInstance,
  params: GetSpaceEnvironmentParams & { entryId: string },
) => {
  return raw.put<EntryProps<T>>(
    http,
    `/spaces/${params.spaceId}/environments/${params.environmentId}/entries/${params.entryId}/archived`,
  )
}

export const unarchive: RestEndpoint<'Entry', 'unarchive'> = <T extends KeyValueMap = KeyValueMap>(
  http: AxiosInstance,
  params: GetSpaceEnvironmentParams & { entryId: string },
) => {
  return raw.del<EntryProps<T>>(
    http,
    `/spaces/${params.spaceId}/environments/${params.environmentId}/entries/${params.entryId}/archived`,
  )
}

export const create: RestEndpoint<'Entry', 'create'> = <T extends KeyValueMap = KeyValueMap>(
  http: AxiosInstance,
  params: GetSpaceEnvironmentParams & { contentTypeId: string; releaseId?: string },
  rawData: CreateEntryProps<T>,
) => {
  if (params.releaseId) {
    return releaseEntry.create(http, params as CreateReleaseEntryParams, rawData, {})
  }

  const data = copy(rawData)

  return raw.post<EntryProps<T>>(
    http,
    `/spaces/${params.spaceId}/environments/${params.environmentId}/entries`,
    data,
    {
      headers: {
        'X-Contentful-Content-Type': params.contentTypeId,
      },
    },
  )
}

export const createWithId: RestEndpoint<'Entry', 'createWithId'> = <
  T extends KeyValueMap = KeyValueMap,
>(
  http: AxiosInstance,
  params: GetSpaceEnvironmentParams & {
    entryId: string
    contentTypeId: string
    releaseId?: string
  },
  rawData: CreateEntryProps<T>,
) => {
  if (params.releaseId) {
    return releaseEntry.createWithId(http, params as CreateWithIdReleaseEntryParams, rawData, {})
  }
  const data = copy(rawData)

  return raw.put<EntryProps<T>>(
    http,
    `/spaces/${params.spaceId}/environments/${params.environmentId}/entries/${params.entryId}`,
    data,
    {
      headers: {
        'X-Contentful-Content-Type': params.contentTypeId,
      },
    },
  )
}

export const references: RestEndpoint<'Entry', 'references'> = (
  http: AxiosInstance,
  params: GetSpaceEnvironmentParams & {
    entryId: string
    include?: number
  },
): Promise<EntryReferenceProps> => {
  const { spaceId, environmentId, entryId, include } = params

  const level = include || 2

  return raw.get<EntryReferenceProps>(
    http,
    `/spaces/${spaceId}/environments/${environmentId}/entries/${entryId}/references?include=${level}`,
  )
}
