# Wix Velo Radius Search

Build a searchable directory in Wix Studio. Visitors enter a city or postal code, choose a radius of 10, 25 or 50 km, and see the nearest listings first. A category filter works with or without a location.

The sample uses fictional listings around Berlin and Potsdam. No API key or map is required. Local geocoding matches a city or postal code to a point in your own CMS. Distances use the Haversine formula and represent straight-line distances from that point.

## 1. Set up Wix CMS

Create two collections with these exact IDs and field keys. Set up the field types before importing the matching CSV from [samples](samples). Map each header to its field and let Wix generate item IDs.

| Collection ID | Text fields | Number fields |
| --- | --- | --- |
| Directory | title, city, category | latitude, longitude |
| SearchLocations | title, postalCode | latitude, longitude |

In SearchLocations, title is the city name. Store postal codes as text to preserve leading zeros. Use decimal degrees and provide a title for every listing.

**Public data only.** Allow everyone to read these collections and restrict writes to administrators. Every field in both collections can be read by visitors. Keep private addresses, unapproved submissions and contact details in separate restricted collections. Use only coordinates suitable for publication.

## 2. Add the page controls

Enable code in Wix Studio. Add the elements below and assign the IDs without the leading #. Leave them visible and disconnected from datasets.

| Element | ID | Suggested label or purpose |
| --- | --- | --- |
| Text input | locationInput | City or postal code |
| Dropdown | radiusDropdown | Radius |
| Dropdown | categoryDropdown | Category |
| Button | searchButton | Search |
| Button | clearButton | Clear |
| Text | statusText | Loading state, result count and errors |
| Repeater | resultsRepeater | Listings |
| Text inside repeater | nameText | Listing name |
| Text inside repeater | detailsText | City, category and distance |

## 3. Install the code

1. Create a public Velo file named radius.js and paste in [the search module](public/radius.js).
2. Paste [the page code](pages/Search.js) into the directory page's code panel. Merge with existing page logic if needed.
3. Preview the page with the sample data. Ensure the same data is available in the live collections before publishing.

The page fills both dropdowns on load. Click Search after changing filters. Clear resets the controls and restores all listings.

## 4. Check the results in Preview

| Input | Expected result |
| --- | --- |
| Initial load | All three listings sorted by name |
| Berlin, 10 km | North Studio followed by River Workshop |
| 10115, 50 km, Studio | North Studio followed by Garden Studio |
| Potsdam, 10 km, Workshop | No matches |
| Unknown city | Location unavailable |
| Clear | All three listings with distances removed |

If the page fails to load, check the collection IDs, read permissions and element IDs. If a listing disappears only during location searches, check its numeric coordinates.

## Coverage and scale

- Matching ignores case and extra whitespace. Only exact names and codes in SearchLocations are supported. For duplicate city names use a unique postal code. There is no external geocoding fallback.
- Blank location skips the distance filter. Invalid listing coordinates are excluded from distance searches. Filtering uses unrounded distances.
- Both collections load in batches into the browser on page load. This approach suits small public directories. For large collections, move filtering and pagination to the backend before deployment.

## Local tests

With Node.js 20 or later, run `npm test` from the repository root. No package installation is needed. Tests cover the search module and CSV fixtures. The Wix page requires separate testing in Preview.

## Contributing

For a bug report, include a fictional example, the selected filters and the expected and actual results. Run the tests before submitting changes.

[MIT license](LICENSE)
