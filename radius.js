const normalize = value => String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ')
const radians = degrees => degrees * Math.PI / 180

function valid({latitude, longitude}) {
  return Number.isFinite(latitude) && Math.abs(latitude) <= 90 &&
    Number.isFinite(longitude) && Math.abs(longitude) <= 180
}

export function distanceKm(a, b) {
  if (!valid(a) || !valid(b)) throw new RangeError('Invalid coordinates')
  const h = Math.sin(radians(b.latitude - a.latitude) / 2) ** 2 +
    Math.cos(radians(a.latitude)) * Math.cos(radians(b.latitude)) *
    Math.sin(radians(b.longitude - a.longitude) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(Math.min(1, h)))
}

export function search(listings, locations, query, radius, category = '') {
  const key = normalize(query)
  const matches = locations.filter(row => key &&
    [row.title, row.postalCode].some(value => normalize(value) === key))
  if (key && !matches.length) return {message: 'City or postal code unavailable.', rows: []}
  if (matches.length > 1) return {message: 'Multiple locations match. Try a unique postal code.', rows: []}
  const origin = matches[0]
  if (origin && !valid(origin)) return {message: 'Location coordinates unavailable.', rows: []}
  if (origin && (!Number.isFinite(radius) || radius <= 0)) {
    return {message: 'Select a positive radius.', rows: []}
  }
  const rows = listings
    .filter(row => !category || row.category === category)
    .filter(row => !origin || valid(row))
    .map(row => ({...row, km: origin ? distanceKm(origin, row) : null}))
    .filter(row => !origin || row.km <= radius)
    .sort((a, b) => (a.km - b.km) || a.title.localeCompare(b.title))
  return {rows, message: rows.length ? rows.length + (rows.length === 1 ? ' result' : ' results') : 'No matches. Try another category or a wider radius.'}
}
