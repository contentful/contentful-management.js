import { vi, expect, describe, test } from 'vitest'
import { cloneMock, assetWithFilesMock } from '../../../mocks/entities'
import { wrapAsset } from '../../../../../lib/entities/asset'
import setupRestAdapter from '../helpers/setupRestAdapter'
import type contentfulSdkCore from 'contentful-sdk-core'

function setup(promise, params = {}) {
  return {
    ...setupRestAdapter(promise, params),
    entityMock: cloneMock('asset'),
  }
}

vi.mock('contentful-sdk-core', async (importOriginal) => {
  const orig = await importOriginal<typeof contentfulSdkCore>()
  return {
    ...orig,
    createHttpClient: vi.fn(),
  }
})

describe('Rest Asset', { concurrent: true }, async () => {
  test('Asset processing for multiple locales succeeds', async () => {
    const responseMock = cloneMock('asset')
    responseMock.fields = {
      file: {
        'en-US': {
          fileName: 'filename.jpg',
          url: 'http://server/filename.jpg',
        },
        'de-DE': {
          fileName: 'filename.jpg',
          url: 'http://server/filename.jpg',
        },
      },
    }
    const { httpMock, adapterMock, entityMock } = setup(Promise.resolve({ data: responseMock }))
    entityMock.fields = {
      file: {
        'en-US': {
          fileName: 'filename.jpg',
          upload: 'http://server/filename.jpg',
        },
        'de-DE': {
          fileName: 'filename.jpg',
          upload: 'http://server/filename.jpg',
        },
      },
    }
    entityMock.sys.version = 2
    const entity = wrapAsset((...args) => adapterMock.makeRequest(...args), entityMock)
    return entity.processForAllLocales().then(() => {
      expect(httpMock.put.mock.calls[0][0]).equals(
        '/spaces/mock-space-id/environments/mock-environment-id/assets/id/files/en-US/process',
        'en-US locale is sent',
      )
      expect(httpMock.put.mock.calls[1][0]).equals(
        '/spaces/mock-space-id/environments/mock-environment-id/assets/id/files/de-DE/process',
        'de-DE locale is sent',
      )
      expect(httpMock.put.mock.calls[0][2].headers['X-Contentful-Version']).equals(
        2,
        'version header is sent for first locale',
      )
      expect(httpMock.put.mock.calls[1][2].headers['X-Contentful-Version']).equals(
        2,
        'version header is sent for second locale',
      )
      expect(httpMock.get.mock.calls[0][0]).equals(
        '/spaces/mock-space-id/environments/mock-environment-id/assets/id',
        'asset was checked after processing for first locale',
      )
      expect(httpMock.get.mock.calls[1][0]).equals(
        '/spaces/mock-space-id/environments/mock-environment-id/assets/id',
        'asset was checked after processing for second locale',
      )
    })
  })

  test('Asset processing for one locale succeeds', async () => {
    const responseMock = cloneMock('asset')
    responseMock.fields = {
      file: {
        'en-US': {
          fileName: 'filename.jpg',
          url: 'http://server/filename.jpg',
        },
      },
    }
    const { httpMock, entityMock, adapterMock } = setup(Promise.resolve({ data: responseMock }))
    entityMock.sys.version = 2
    const entity = wrapAsset((...args) => adapterMock.makeRequest(...args), entityMock)
    return entity.processForLocale('en-US').then(() => {
      expect(httpMock.put.mock.calls[0][0]).equals(
        '/spaces/mock-space-id/environments/mock-environment-id/assets/id/files/en-US/process',
        'correct locale is sent',
      )
      expect(httpMock.put.mock.calls[0][2].headers['X-Contentful-Version']).equals(
        2,
        'version header is sent',
      )
      expect(httpMock.get.mock.calls[0][0]).equals(
        '/spaces/mock-space-id/environments/mock-environment-id/assets/id',
        'asset was checked after processing',
      )
    })
  })

  test('Asset processing for one locale fails due to timeout', { timeout: 35_000 }, async () => {
    const responseMock = cloneMock('asset')
    responseMock.fields = {
      file: { 'en-US': { fileName: 'filename.jpg' } }, // url property never sent in response
    }
    const { httpMock, entityMock, adapterMock } = setup(Promise.resolve({ data: responseMock }))
    entityMock.sys.version = 2
    const entity = wrapAsset((...args) => adapterMock.makeRequest(...args), entityMock)
    try {
      await entity.processForLocale('en-US')
    } catch (error) {
      expect(httpMock.get.mock.calls.length, 'asset is checked multiple times').toBeGreaterThan(1)
      expect(error.name).equals('AssetProcessingTimeout', 'timeout is thrown')
    }
  })

  test('Asset processing for multiple locales succeeds', async () => {
    const responseMock = cloneMock('asset')
    responseMock.fields = {
      file: {
        'en-US': {
          fileName: 'filename.jpg',
          url: 'http://server/filename.jpg',
        },
        'de-DE': {
          fileName: 'filename.jpg',
          url: 'http://server/filename.jpg',
        },
      },
    }
    const { httpMock, entityMock, adapterMock } = setup(Promise.resolve({ data: responseMock }))
    entityMock.fields = {
      file: {
        'en-US': {
          fileName: 'filename.jpg',
          upload: 'http://server/filename.jpg',
        },
        'de-DE': {
          fileName: 'filename.jpg',
          upload: 'http://server/filename.jpg',
        },
      },
    }
    entityMock.sys.version = 2
    const entity = wrapAsset((...args) => adapterMock.makeRequest(...args), entityMock)
    return entity.processForAllLocales().then(() => {
      expect(httpMock.put.mock.calls[0][0]).equals(
        '/spaces/mock-space-id/environments/mock-environment-id/assets/id/files/en-US/process',
        'en-US locale is sent',
      )
      expect(httpMock.put.mock.calls[1][0]).equals(
        '/spaces/mock-space-id/environments/mock-environment-id/assets/id/files/de-DE/process',
        'de-DE locale is sent',
      )
      expect(httpMock.put.mock.calls[0][2].headers['X-Contentful-Version']).equals(
        2,
        'version header is sent for first locale',
      )
      expect(httpMock.put.mock.calls[1][2].headers['X-Contentful-Version']).equals(
        2,
        'version header is sent for second locale',
      )
      expect(httpMock.get.mock.calls[0][0]).equals(
        '/spaces/mock-space-id/environments/mock-environment-id/assets/id',
        'asset was checked after processing for first locale',
      )
      expect(httpMock.get.mock.calls[1][0]).equals(
        '/spaces/mock-space-id/environments/mock-environment-id/assets/id',
        'asset was checked after processing for second locale',
      )
    })
  })

  test(
    'Asset processing for multiple locales fails due to timeout',
    { timeout: 35_000 },
    async () => {
      const responseMock = cloneMock('asset')
      responseMock.fields = {
        file: {
          'en-US': { fileName: 'filename.jpg' }, // url property never sent
          'de-DE': { fileName: 'filename.jpg' }, // url property never sent
        },
      }
      const { httpMock, adapterMock, entityMock } = setup(Promise.resolve({ data: responseMock }))
      entityMock.fields = {
        file: {
          'en-US': {
            fileName: 'filename.jpg',
            upload: 'http://server/filename.jpg',
          },
          'de-DE': {
            fileName: 'filename.jpg',
            upload: 'http://server/filename.jpg',
          },
        },
      }
      entityMock.sys.version = 2
      const entity = wrapAsset((...args) => adapterMock.makeRequest(...args), entityMock)
      return entity.processForAllLocales().catch((error) => {
        expect(httpMock.get.mock.calls.length, 'asset is checked multiple times').toBeGreaterThan(1)
        expect(error.name).equals('AssetProcessingTimeout', 'timeout is thrown')
      })
    },
  )

  test('Asset update with tags works', async () => {
    const { adapterMock, httpMock } = setup()
    const entityMock = cloneMock('assetWithTags')
    entityMock.sys.version = 2
    const entity = wrapAsset((...args) => adapterMock.makeRequest(...args), entityMock)
    entity.metadata.tags[0] = {
      name: 'newname',
      sys: entityMock.metadata.tags[0].sys,
    }
    return entity.update().then((response) => {
      expect(response.toPlainObject, 'response is wrapped').to.be.ok
      expect(httpMock.put.mock.calls[0][1].metadata.tags[0].name).equals(
        'newname',
        'metadata is sent',
      )
      expect(httpMock.put.mock.calls[0][2].headers['X-Contentful-Version']).equals(
        2,
        'version header is sent',
      )
      return {
        httpMock,
        entityMock,
        response,
      }
    })
  })

  test('API call createAssetFromFiles', async () => {
    const { httpMock, adapterMock } = setup(Promise.resolve({}))

    httpMock.post.mockReturnValueOnce(
      Promise.resolve({
        data: {
          sys: {
            id: 'some_random_id',
          },
        },
      }),
    )

    httpMock.post.mockReturnValueOnce(
      Promise.resolve({
        data: {
          sys: {
            id: 'some_random_id',
          },
        },
      }),
    )

    httpMock.post.mockReturnValueOnce(
      Promise.resolve({
        data: assetWithFilesMock,
      }),
    )

    return adapterMock
      .makeRequest({
        entityType: 'Asset',
        action: 'createFromFiles',
        params: { spaceId: 'id' },
        payload: {
          fields: {
            file: {
              locale: {
                contentType: 'image/svg+xml',
                fileName: 'filename.svg',
                file: '<svg xmlns="http://www.w3.org/2000/svg"><path fill="red" d="M50 50h150v50H50z"/></svg>',
              },
              locale2: {
                contentType: 'image/svg+xml',
                fileName: 'filename.svg',
                file: '<svg xmlns="http://www.w3.org/2000/svg"><path fill="blue" d="M50 50h150v50H50z"/></svg>',
              },
            },
          },
        },
      })
      .then(() => {
        expect(httpMock.post.mock.calls[0][1]).equals(
          '<svg xmlns="http://www.w3.org/2000/svg"><path fill="red" d="M50 50h150v50H50z"/></svg>',
          'uploads file #1 to upload endpoint',
        )
        expect(httpMock.post.mock.calls[1][1]).equals(
          '<svg xmlns="http://www.w3.org/2000/svg"><path fill="blue" d="M50 50h150v50H50z"/></svg>',
          'uploads file #2 to upload endpoint',
        )
      })
  })

  test('getManyWithCursor', async () => {
    const { httpMock, adapterMock } = setup(Promise.resolve({}))
    const cursorResponse = {
      sys: { type: 'Array' },
      items: [],
      pages: { next: '/spaces/space123/environments/master/assets?pageNext=abc123' },
    }

    httpMock.get.mockReturnValue(Promise.resolve({ data: cursorResponse }))

    return adapterMock
      .makeRequest({
        entityType: 'Asset',
        action: 'getManyWithCursor',
        userAgent: 'mocked',
        params: {
          spaceId: 'space123',
          environmentId: 'master',
          query: { limit: 10 },
        },
      })
      .then((r: any) => {
        expect(httpMock.get.mock.calls[0][0]).to.eql('/spaces/space123/environments/master/assets')
        expect(httpMock.get.mock.calls[0][1].params).to.eql({ cursor: true, limit: 10 })
        expect(r.pages.next).to.eql('abc123')
      })
  })

  test('getManyWithCursor with pageNext token', async () => {
    const { httpMock, adapterMock } = setup(Promise.resolve({}))
    const cursorResponse = { sys: { type: 'Array' }, items: [], pages: {} }

    httpMock.get.mockReturnValue(Promise.resolve({ data: cursorResponse }))

    return adapterMock
      .makeRequest({
        entityType: 'Asset',
        action: 'getManyWithCursor',
        userAgent: 'mocked',
        params: {
          spaceId: 'space123',
          environmentId: 'master',
          query: { pageNext: 'next-cursor-token' },
        },
      })
      .then((r: any) => {
        expect(httpMock.get.mock.calls[0][1].params).to.eql({
          cursor: true,
          pageNext: 'next-cursor-token',
        })
        expect(r.pages).to.eql({})
      })
  })

  test('getManyWithCursor throws when releaseId is provided', async () => {
    const { adapterMock } = setup(Promise.resolve({}))
    await expect(
      adapterMock.makeRequest({
        entityType: 'Asset',
        action: 'getManyWithCursor',
        userAgent: 'mocked',
        params: { spaceId: 'space123', environmentId: 'master', releaseId: 'release123' },
      }),
    ).rejects.toThrow('getManyWithCursor is not supported for release-scoped assets')
  })

  describe('getPublishedWithCursor', () => {
    test('should call http client with expected params', async () => {
      const { httpMock, adapterMock } = setup(Promise.resolve({}))

      httpMock.get.mockReturnValue(
        Promise.resolve({
          data: {
            sys: { type: 'Array' },
            items: [],
            pages: {},
          },
        }),
      )

      await adapterMock.makeRequest({
        entityType: 'Asset',
        action: 'getPublishedWithCursor',
        userAgent: 'mocked',
        params: {
          spaceId: 'space123',
          environmentId: 'master',
          query: {
            order: '-sys.updatedAt',
            limit: 2,
          },
        },
      })

      expect(httpMock.get.mock.calls[0][0]).to.eql(
        '/spaces/space123/environments/master/public/assets',
      )
      expect(httpMock.get.mock.calls[0][1].params).toEqual({
        order: '-sys.updatedAt',
        limit: 2,
        cursor: true,
      })
    })

    test('should return cursor paginated asset collection', async () => {
      const { httpMock, adapterMock } = setup(Promise.resolve({}))
      const pagePrev = 'page-prev-token'
      const pageNext = 'page-next-token'
      const cursorResponse = {
        sys: { type: 'Array' },
        items: [
          { id: 'KJMyAFQcQwEuFCroceCYQ', type: 'Asset' },
          { id: '4SKG43AdaDbcXi4rQdgFsu', type: 'Asset' },
        ],
        pages: {
          prev: `/spaces/space123/environments/master/public/assets?pagePrev=${pagePrev}`,
          next: `/spaces/space123/environments/master/public/assets?pageNext=${pageNext}`,
        },
      }

      httpMock.get.mockReturnValue(Promise.resolve({ data: cursorResponse }))

      const response = await adapterMock.makeRequest({
        entityType: 'Asset',
        action: 'getPublishedWithCursor',
        userAgent: 'mocked',
        params: {
          spaceId: 'space123',
          environmentId: 'master',
          query: {},
        },
      })

      expect(response).toEqual({
        ...cursorResponse,
        pages: {
          prev: pagePrev,
          next: pageNext,
        },
      })
    })

    test('should support forward pagination', async () => {
      const { httpMock, adapterMock } = setup(Promise.resolve({}))
      const pageNextToken = 'page-next'

      httpMock.get.mockReturnValue(
        Promise.resolve({
          data: {
            sys: { type: 'Array' },
            items: [],
            pages: {},
          },
        }),
      )

      await adapterMock.makeRequest({
        entityType: 'Asset',
        action: 'getPublishedWithCursor',
        userAgent: 'mocked',
        params: {
          spaceId: 'space123',
          environmentId: 'master',
          query: {
            pageNext: pageNextToken,
          },
        },
      })

      expect(httpMock.get.mock.calls[0][1].params).toEqual({
        cursor: true,
        pageNext: pageNextToken,
      })
    })

    test('should support backward pagination', async () => {
      const { httpMock, adapterMock } = setup(Promise.resolve({}))
      const pagePrevToken = 'page-prev'

      httpMock.get.mockReturnValue(
        Promise.resolve({
          data: {
            sys: { type: 'Array' },
            items: [],
            pages: {},
          },
        }),
      )

      await adapterMock.makeRequest({
        entityType: 'Asset',
        action: 'getPublishedWithCursor',
        userAgent: 'mocked',
        params: {
          spaceId: 'space123',
          environmentId: 'master',
          query: {
            pagePrev: pagePrevToken,
          },
        },
      })

      expect(httpMock.get.mock.calls[0][1].params).toEqual({
        cursor: true,
        pagePrev: pagePrevToken,
      })
    })
  })
})
