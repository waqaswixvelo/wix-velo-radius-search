import wixData from 'wix-data'
import { search } from 'public/radius.js'

async function readCollection(id) {
  let page = await wixData.query(id).ascending('_id').limit(100).find()
  const rows = [...page.items]
  while (page.hasNext()) {
    page = await page.next()
    rows.push(...page.items)
  }
  return rows
}

$w.onReady(async () => {
  const results = $w('#resultsRepeater')
  const location = $w('#locationInput')
  const radius = $w('#radiusDropdown')
  const category = $w('#categoryDropdown')
  const status = $w('#statusText')
  const find = $w('#searchButton')
  const clear = $w('#clearButton')
  find.disable()
  clear.disable()
  status.text = 'Loading directory…'

  function render($item, row) {
    $item('#nameText').text = row.title
    $item('#detailsText').text = [row.city, row.category,
      row.km === null ? '' : row.km.toFixed(1) + ' km'].filter(Boolean).join(' · ')
  }
  results.onItemReady(render)
  results.data = []
  try {
    const [listings, locations] = await Promise.all([
      readCollection('Directory'), readCollection('SearchLocations')
    ])
    radius.options = [10, 25, 50].map(n => ({label: n + ' km', value: String(n)}))
    const categories = [...new Set(listings.map(row => row.category).filter(Boolean))].sort()
    category.options = [{label: 'All categories', value: 'all'},
      ...categories.map((label, i) => ({label, value: String(i)}))]

    function refresh() {
      const selected = categories[Number(category.value)] || ''
      const {rows, message} = search(listings, locations, location.value, Number(radius.value), selected)
      results.data = rows
      results.forEachItem(render)
      status.text = message
    }
    function reset() {
      location.value = ''
      category.value = 'all'
      radius.value = '10'
      refresh()
    }
    reset()
    find.onClick(refresh)
    clear.onClick(reset)
    find.enable()
    clear.enable()
  } catch (error) {
    console.error('Directory setup failed', error)
    status.text = 'Could not load the directory. Please reload the page.'
  }
})
