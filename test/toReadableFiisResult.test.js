jest.mock('../src/utils/http')
const { fetchDecoded } = require('../src/utils/http')
const toReadableFiisResult = require('../src/toReadableFiisResult')

const buildFiisHtml = (rows = '') => `
  <table id="tabelaResultado">
    <thead>
      <tr><th>Papel</th><th>Cotação</th><th>DY</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
`

const buildDividendHtml = (value = '') => `
  <table id="resultado">
    <thead>
      <tr><th>Data</th><th>Valor</th><th>Tipo</th></tr>
    </thead>
    <tbody>
      ${value ? `<tr><td>15/03/2025</td><td>${value}</td><td>Rendimento</td></tr>` : ''}
    </tbody>
  </table>
`

const SAMPLE_FIIS_HTML = buildFiisHtml(`
  <tr><td>HGLG11</td><td>175,00</td><td>9,50%</td></tr>
  <tr><td>KNRI11</td><td>155,00</td><td>7,80%</td></tr>
`)

describe('toReadableFiisResult', () => {
  beforeEach(() => jest.clearAllMocks())

  it('returns one object per FII', async () => {
    fetchDecoded.mockResolvedValue(buildDividendHtml('1,85'))
    const result = await toReadableFiisResult(SAMPLE_FIIS_HTML)
    expect(result).toHaveLength(2)
  })

  it('enriches each FII with its last dividend', async () => {
    fetchDecoded
      .mockResolvedValueOnce(buildDividendHtml('1,85'))
      .mockResolvedValueOnce(buildDividendHtml('1,20'))

    const result = await toReadableFiisResult(SAMPLE_FIIS_HTML)
    expect(result[0]['Últ. Dividendo']).toBe(1.85)
    expect(result[1]['Últ. Dividendo']).toBe(1.2)
  })

  it('sets dividend to null when no dividend data is found', async () => {
    fetchDecoded.mockResolvedValue(buildDividendHtml())
    const result = await toReadableFiisResult(SAMPLE_FIIS_HTML)
    expect(result[0]['Últ. Dividendo']).toBeNull()
    expect(result[1]['Últ. Dividendo']).toBeNull()
  })

  it('preserves all original FII fields', async () => {
    fetchDecoded.mockResolvedValue(buildDividendHtml('1,50'))
    const [hglg11] = await toReadableFiisResult(SAMPLE_FIIS_HTML)
    expect(hglg11.Papel).toBe('HGLG11')
    expect(hglg11['Cotação']).toBe(175)
    expect(hglg11.DY).toBeCloseTo(0.095)
  })

  it('fetches dividends in parallel (one call per FII)', async () => {
    fetchDecoded.mockResolvedValue(buildDividendHtml('1,00'))
    await toReadableFiisResult(SAMPLE_FIIS_HTML)
    expect(fetchDecoded).toHaveBeenCalledTimes(2)
  })

  it('returns an empty array when the table has no rows', async () => {
    const result = await toReadableFiisResult(buildFiisHtml())
    expect(result).toEqual([])
    expect(fetchDecoded).not.toHaveBeenCalled()
  })
})