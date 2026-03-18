const { parseTableData } = require('./utils/parser')

/**
 * Parses stock (ações) data from a Fundamentus results HTML page.
 * @param {string} html
 * @returns {Array<Record<string, number|string>>}
 */
const toReadableStocksResult = (html) => parseTableData(html, 'table#resultado')

module.exports = toReadableStocksResult