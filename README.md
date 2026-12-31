# cave

Forwarding page for the QR codes on the wine-cellar bottle tags.

Each tag's QR holds `https://tourvieilleconsulting.github.io/cave/?NNNN` (NNNN = bottle number).
`index.html` forwards to the current guest page, adding the bottle number.

To move the guest pages to another host, change only the `TARGET` line in `index.html`.
Never rename this repository or the GitHub account: every printed QR would stop working.

## Pages

- `carte/`: map of the wines.
- `liste/`: wine list for the iPad (search, filters, sorting). It reads the same live feed as the map, so it needs no update when bottles change.
- `plan/`: drawing of the cellar racks with the wines of each section, reached from the Liste / Carte / Cave switch and from each wine.
  `plan/place.js` holds the arrangement (sections, colours, heights) and is used by all three pages. After a change, raise its `?v=` number in the three `index.html` files.
  It also holds the wine types and the dish table used by the filters of both `liste/` and `carte/`.
  The owner of a bottle (feed field `own`, empty = Olivier) decides its rack: a son's bottle goes to the sons' rack, Olivier's go by type and region.
  `OWNERS` there must match `OWNERS` in the Apps Script project. `dims` on a rack is the notice shown while its layout is provisional.
  `SHOW_ASK` in that file decides whether the place of high-value bottles is shown. The site is public; the owner chose to show them (22/12/2026).
- `etiquettes/`: page to print neck tags (a damaged one, or those of new bottles). `tag.js` draws the tags and builds the PDF in the browser.
  The list of new tags and the review request come from the Apps Script project "Cave invités" (`Etiquettes.gs`); actions there need the family code.
