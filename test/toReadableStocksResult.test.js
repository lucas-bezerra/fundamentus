const toReadableStocksResult = require('../src/toReadableStocksResult')

const buildStocksHtml = (rows = '') => `
  <table id="resultado">
    <thead>
      <tr>
        <th>Papel</th><th>Cotação</th><th>P/L</th>
        <th>P/VP</th><th>DY</th><th>Mrg Líq</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
`

const SAMPLE_HTML = buildStocksHtml(`
  <tr>
    <td>PETR4</td><td>38,50</td><td>5,20</td>
    <td>1,10</td><td>12,34%</td><td>18,50%</td>
  </tr>
  <tr>
    <td>VALE3</td><td>65,10</td><td>4,80</td>
    <td>0,90</td><td>8,90%</td><td>22,30%</td>
  </tr>
`)

describe('toReadableStocksResult', () => {
  it('returns an array of stock objects', () => {
    const result = toReadableStocksResult(SAMPLE_HTML)
    expect(Array.isArray(result)).toBe(true)
    expect(result).toHaveLength(2)
  })

  it('correctly parses numeric fields', () => {
    const [petr4] = toReadableStocksResult(SAMPLE_HTML)
    expect(petr4['Cotação']).toBe(38.5)
    expect(petr4['P/L']).toBe(5.2)
    expect(petr4['P/VP']).toBe(1.1)
  })

  it('converts percentage fields to decimals', () => {
    const [petr4] = toReadableStocksResult(SAMPLE_HTML)
    expect(petr4.DY).toBeCloseTo(0.1234)
    expect(petr4['Mrg Líq']).toBeCloseTo(0.185)
  })

  it('keeps the ticker as a string', () => {
    const [petr4] = toReadableStocksResult(SAMPLE_HTML)
    expect(petr4.Papel).toBe('PETR4')
  })

  it('parses all rows', () => {
    const result = toReadableStocksResult(SAMPLE_HTML)
    expect(result[1].Papel).toBe('VALE3')
    expect(result[1]['Cotação']).toBe(65.1)
  })

  it('returns an empty array when the table has no rows', () => {
    expect(toReadableStocksResult(buildStocksHtml())).toEqual([])
  })
})