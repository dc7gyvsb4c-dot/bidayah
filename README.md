# BIDAYAH store

Static site on GitHub Pages (folder `docs/`) with orders stored in Firebase Firestore (free Spark plan).

- `docs/index.html` – home page
- `docs/store.html` – 3D store, cart, order + payment (UTR + code) screen
- `docs/owner.html` – owner order list (Google sign-in, owner Gmail only)
- `docs/report.html` – BIDAYAH STORE REPORT: sales, profit per order, stock, purchases, expenses, monthly P&L, PDF and Excel export (owner Gmail only)
- `docs/lib/` – jsPDF, jsPDF-AutoTable and SheetJS, loaded only when a report is downloaded
- `docs/config.js` – WhatsApp number, owner Gmail, Firebase web config
- `firestore.rules` – security rules (paste into Firebase console → Firestore → Rules)

## Stock
- `products/{piece}` holds the pieces left per size. Everyone can read it, so the store marks sold-out sizes.
- A website order saves the order and lowers the stock in one transaction. The rules let a customer lower stock only by what a brand-new order in the same write takes (`mv`).
- Pieces with no `products` entry are not tracked and never sell out. Purchases in the report add stock; cancelling an unpaid order in the report puts its pieces back.

## Security
- Customers can only create a new order and read their own order by its secret 24-character key.
- Only the owner Gmail (verified) can list, change or delete orders and see payment codes.
- A customer can mark an order paid only after the owner confirms it, and only with the right 4-digit code.
- The Firebase web config in `config.js` is public by design; the rules are what protect the data.

## Setup
1. Repo Settings → Pages → Deploy from branch `main`, folder `/docs`.
2. Firebase console: create project → Firestore (production mode) → Authentication → Google → add `<user>.github.io` to Authorized domains → register a Web app.
3. Put the web config, the SHA-256 of the owner Gmail and the WhatsApp number in `docs/config.js`. Paste `firestore.rules` into the Firebase console with OWNER_GMAIL replaced by the owner Gmail, and publish. The Gmail is kept out of this public repo.
