const { parseTableData } = require('./utils/parser')
const { fetchDecoded } = require('./utils/http')

const DIVIDENDS_BASE_URL = 'https://www.fundamentus.com.br/fii_proventos.php'

/**
 * Fetches the most recent dividend value for a given FII ticker.
 * @param {string} ticker
 * @returns {Promise<number|null>}
 */
const fetchLastDividend = async (ticker) => {
  const html = await fetchDecoded(`${DIVIDENDS_BASE_URL}?papel=${ticker}&tipo=2`)
  const [latest] = parseTableData(html, 'table#resultado')
  return latest?.Valor ?? null
}

/**
 * Parses FII data from a Fundamentus results HTML page
 * and enriches each entry with its most recent dividend value.
 * @param {string} html
 * @returns {Promise<Array<Record<string, number|string|null>>>}
 */
const toReadableFiisResult = async (html) => {
  const fiis = parseTableData(html, 'table#tabelaResultado')
  const dividends = await Promise.all(
    fiis.map(({ Papel }) => (Papel ? fetchLastDividend(Papel) : null))
  )
  return fiis.map((fii, i) => ({ ...fii, 'Últ. Dividendo': dividends[i] }))
}

module.exports = toReadableFiisResult