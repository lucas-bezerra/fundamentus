const iconv = require('iconv-lite')

jest.mock('node-fetch')
const fetch = require('node-fetch')
const { fetchDecoded } = require('../../src/utils/http')

/**
 * Simulates a Fundamentus-style response: text encoded in latin1.
 */
const mockLatin1Response = (text) => {
  const buffer = iconv.encode(text, 'latin1')
  fetch.mockResolvedValueOnce({
    buffer: () => Promise.resolve(buffer),
  })
}

describe('fetchDecoded', () => {
  beforeEach(() => jest.clearAllMocks())

  it('correctly decodes latin1 special characters to UTF-8', async () => {
    mockLatin1Response('Cotação, Ação, Variação')
    const result = await fetchDecoded('https://example.com')
    expect(result).toContain('Cotação')
    expect(result).toContain('Ação')
    expect(result).toContain('Variação')
  })

  it('calls fetch with the provided URL', async () => {
    mockLatin1Response('content')
    await fetchDecoded('https://example.com/test')
    expect(fetch).toHaveBeenCalledWith(
      'https://example.com/test',
      expect.any(Object)
    )
  })

  it('uses the default headers when none are provided', async () => {
    mockLatin1Response('content')
    await fetchDecoded('https://example.com')
    const [, options] = fetch.mock.calls[0]
    expect(options.headers).toHaveProperty('accept')
    expect(options.headers).toHaveProperty('accept-language')
  })

  it('overrides headers when custom headers are provided', async () => {
    mockLatin1Response('content')
    const customHeaders = { 'x-custom-header': 'value' }
    await fetchDecoded('https://example.com', customHeaders)
    const [, options] = fetch.mock.calls[0]
    expect(options.headers).toEqual(customHeaders)
  })

  it('returns a UTF-8 string', async () => {
    mockLatin1Response('simple content')
    const result = await fetchDecoded('https://example.com')
    expect(typeof result).toBe('string')
  })
})