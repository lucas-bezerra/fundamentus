const fundamentus = require('./../src/index')

const run = async () => {
  const stocks = await fundamentus.getStocksInfo()
  console.log(`--- Ações ---`)
  for (const stock of stocks) {
    console.log(JSON.stringify(stock, null, 2))
  }
  
  const fiis = await fundamentus.getFiisInfo()
  console.log(`--- FIIs ---`)
  for (const fii of fiis) {
    console.log(JSON.stringify(fii, null, 2))
  }
}

run()
