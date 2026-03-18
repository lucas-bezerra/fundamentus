const cheerio = require('cheerio')

/**
 * Converts a Brazilian-formatted number string to a float.
 * Handles dot-separated thousands, comma decimal separator, and percentage suffix.
 * @param {string} value
 * @returns {number|string} Parsed number, or the original string if unparseable
 */
const parseBrazilianNumber = (value) => {
  if (!value || typeof value !== 'string') return value
  const cleaned = value.replace(/\./g, '').replace(',', '.').trim()
  if (cleaned.endsWith('%')) return parseFloat(cleaned) / 100
  const parsed = parseFloat(cleaned)
  return isNaN(parsed) ? value : parsed
}

/**
 * Extracts rows from an HTML table into an array of objects,
 * using the thead headers as keys.
 * @param {string} html
 * @param {string} tableSelector CSS selector for the target table
 * @returns {Array<Record<string, number|string>>}
 */
const parseTableData = (html, tableSelector) => {
  const $ = cheerio.load(html)
  const headers = []

  $(`${tableSelector} thead tr th`).each((_, el) => {
    headers.push($(el).text().trim())
  })

  return $(`${tableSelector} tbody tr`).map((_, row) => {
    const rowData = {}
    $(row).find('td').each((i, cell) => {
      rowData[headers[i]] = parseBrazilianNumber($(cell).text())
    })
    return rowData
  }).get()
}

module.exports = { parseBrazilianNumber, parseTableData }