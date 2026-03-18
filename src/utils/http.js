const fetch = require('node-fetch')
const iconv = require('iconv-lite')

const DEFAULT_HEADERS = {
  accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9',
  'accept-language': 'en-US,en;q=0.9,pt-BR;q=0.8,pt;q=0.7,es-MX;q=0.6,es;q=0.5',
}

/**
 * Fetches a URL and decodes the response buffer from latin1 to UTF-8.
 * Needed because Fundamentus serves pages encoded in latin1.
 * @param {string} url
 * @param {Record<string, string>} [headers]
 * @returns {Promise<string>} UTF-8 decoded HTML
 */
const fetchDecoded = async (url, headers = DEFAULT_HEADERS) => {
  const response = await fetch(url, { headers })
  const buffer = await response.buffer()
  return iconv.encode(iconv.decode(buffer, 'latin1'), 'utf8').toString('utf8')
}

module.exports = { fetchDecoded }