const { parseBrazilianNumber, parseTableData } = require('../../src/utils/parser')

describe('parseBrazilianNumber', () => {
  describe('valid numbers', () => {
    it('converts a Brazilian-formatted float', () => {
      expect(parseBrazilianNumber('1.234,56')).toBe(1234.56)
    })

    it('handles large numbers with multiple thousand separators', () => {
      expect(parseBrazilianNumber('1.234.567,89')).toBe(1234567.89)
    })

    it('converts a plain integer string', () => {
      expect(parseBrazilianNumber('100')).toBe(100)
    })

    it('converts a number without thousand separator', () => {
      expect(parseBrazilianNumber('38,50')).toBe(38.5)
    })
  })

  describe('percentages', () => {
    it('converts a percentage to its decimal equivalent', () => {
      expect(parseBrazilianNumber('12,34%')).toBeCloseTo(0.1234)
    })

    it('converts a whole-number percentage', () => {
      expect(parseBrazilianNumber('8%')).toBeCloseTo(0.08)
    })
  })

  describe('non-numeric values', () => {
    it('returns the original string when unparseable', () => {
      expect(parseBrazilianNumber('PETR4')).toBe('PETR4')
    })

    it('returns an empty string unchanged', () => {
      expect(parseBrazilianNumber('')).toBe('')
    })

    it('returns null unchanged', () => {
      expect(parseBrazilianNumber(null)).toBeNull()
    })

    it('returns undefined unchanged', () => {
      expect(parseBrazilianNumber(undefined)).toBeUndefined()
    })
  })
})

describe('parseTableData', () => {
  const sampleHtml = `
    <table id="test">
      <thead>
        <tr><th>Papel</th><th>Cotação</th><th>DY</th></tr>
      </thead>
      <tbody>
        <tr><td>PETR4</td><td>38,50</td><td>12,34%</td></tr>
        <tr><td>VALE3</td><td>65,10</td><td>8,90%</td></tr>
      </tbody>
    </table>
  `

  it('returns one object per table row', () => {
    expect(parseTableData(sampleHtml, 'table#test')).toHaveLength(2)
  })

  it('maps header names to parsed cell values', () => {
    const [first] = parseTableData(sampleHtml, 'table#test')
    expect(first.Papel).toBe('PETR4')
    expect(first['Cotação']).toBe(38.5)
    expect(first.DY).toBeCloseTo(0.1234)
  })

  it('parses all rows correctly', () => {
    const [, second] = parseTableData(sampleHtml, 'table#test')
    expect(second.Papel).toBe('VALE3')
    expect(second['Cotação']).toBe(65.1)
    expect(second.DY).toBeCloseTo(0.089)
  })

  it('returns an empty array when the table body has no rows', () => {
    const emptyHtml = `
      <table id="test">
        <thead><tr><th>Papel</th></tr></thead>
        <tbody></tbody>
      </table>
    `
    expect(parseTableData(emptyHtml, 'table#test')).toEqual([])
  })

  it('returns an empty array when the selector does not match', () => {
    expect(parseTableData(sampleHtml, 'table#nonexistent')).toEqual([])
  })

  it('trims whitespace from header names', () => {
    const dirtyHtml = `
      <table id="test">
        <thead><tr><th>  Papel  </th></tr></thead>
        <tbody><tr><td>ITUB4</td></tr></tbody>
      </table>
    `
    const [row] = parseTableData(dirtyHtml, 'table#test')
    expect(row['Papel']).toBe('ITUB4')
  })
})