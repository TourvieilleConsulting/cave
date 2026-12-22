# cave

Forwarding page for the QR codes on the wine-cellar bottle tags.

Each tag's QR holds `https://tourvieilleconsulting.github.io/cave/?NNNN` (NNNN = bottle number).
`index.html` forwards to the current guest page, adding the bottle number.

To move the guest pages to another host, change only the `TARGET` line in `index.html`.
Never rename this repository or the GitHub account: every printed QR would stop working.

## Pages

- `carte/`: map of the wines.
- `liste/`: wine list for the iPad (search, filters, sorting). It reads the same live feed as the map, so it needs no update when bottles change.
