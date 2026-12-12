# BIDAYAH store

Static site on GitHub Pages (folder `docs/`) with orders stored in Firebase Firestore (free Spark plan).

- `docs/index.html` – home page
- `docs/store.html` – 3D store, cart, order + payment (UTR + code) screen
- `docs/owner.html` – order list (team login ID and password only)
- `docs/report.html` – BIDAYAH STORE REPORT: sales, profit per order, stock, purchases, expenses, monthly P&L, PDF and Excel export (team login ID and password only)
- `docs/lib/` – jsPDF, jsPDF-AutoTable and SheetJS, loaded only when a report is downloaded
- `docs/config.js` – WhatsApp number, team login hashes, Firebase web config
- `firestore.rules` – security rules (paste into Firebase console → Firestore → Rules)

## Stock
- `products/{piece}` holds the pieces left per size. Everyone can read it, so the store marks sold-out sizes.
- A website order saves the order and lowers the stock in one transaction. The rules let a customer lower stock only by what a brand-new order in the same write takes (`mv`).
- Pieces with no `products` entry are not tracked and never sell out. Purchases in the report add stock; cancelling an unpaid order in the report puts its pieces back.

## Security
- Customers can only create a new order and read their own order by its secret 24-character key.
- Only the two team logins (owner@bidayah.store and partner@bidayah.store, password sign-in) can list, change or delete orders and see payment codes.
- A customer can mark an order paid only after the owner confirms it, and only with the right 4-digit code.
- The Firebase web config in `config.js` is public by design; the rules are what protect the data.

## Setup
1. Repo Settings → Pages → Deploy from branch `main`, folder `/docs`.
2. Firebase console: create project → Firestore (production mode) → Authentication → Sign-in method → Email/Password on → Users → add owner@bidayah.store and partner@bidayah.store, each with its own password → register a Web app.
3. Put the web config and the WhatsApp number in `docs/config.js`. After both users exist, paste `firestore.rules` into the Firebase console and publish. Log in with the ID before the @ (owner or partner). Change password from the Report page.
