# BIDAYAH store

Static site on GitHub Pages (folder `docs/`) with orders stored in Firebase Firestore (free Spark plan).

- `docs/index.html` – home page: hero, styles, new pieces, 3D store, early access list (WhatsApp), footer
- `docs/shop.html` – catalog with filters, product page (photos, sizes, size chart, live stock), bag and checkout
- `docs/help.html` – size guide, shipping, returns and exchanges, payments, FAQ, our story, privacy, terms, contact
- `docs/store.html` – 3D store, cart, order + payment (UTR + code) screen
- `docs/products.js` – the catalog: names, prices, sizes, text, swatches and the size chart. Every page reads it
- `docs/shop.js` + `docs/site.css` – shared menu, bag, stock, checkout and order screen for the home, shop and help pages (same order steps as the 3D store)
- `docs/owner.html` – order list (team login ID and password only)
- `docs/report.html` – BIDAYAH STORE REPORT: sales, profit per order, stock, purchases, expenses, monthly P&L, PDF and Excel export (team login ID and password only)
- `docs/lib/` – jsPDF, jsPDF-AutoTable and SheetJS, loaded only when a report is downloaded
- `docs/config.js` – store name, tagline, email, Instagram, address, delivery charge, WhatsApp number, team login hashes, Firebase web config
- `firestore.rules` – security rules (paste into Firebase console → Firestore → Rules)

## Stock
- `products/{piece}` holds the pieces left per size. Everyone can read it, so the store marks sold-out sizes.
- A website order saves the order and lowers the stock in one transaction. The rules let a customer lower stock only by what a brand-new order in the same write takes (`mv`).
- A piece is for sale only once stock is added for it in the report; with no `products` entry it shows as sold out. Purchases in the report add stock; cancelling an unpaid order in the report puts its pieces back.

## Security
- The customer's phone works out the order total, so the Orders page warns when an order's prices or total don't match `products.js`. Check the warning before taking payment.
- Customers can only create a new order and read their own order by its secret 24-character key.
- Only the two team logins (owner@bidayah.store and partner@bidayah.store, password sign-in) can list, change or delete orders and see payment codes.
- A customer can mark an order paid only after the owner confirms it, and only with the right 4-digit code.
- The Firebase web config in `config.js` is public by design; the rules are what protect the data.

## Setup
1. Repo Settings → Pages → Deploy from branch `main`, folder `/docs`.
2. Firebase console: create project → Firestore (production mode) → Authentication → Sign-in method → Email/Password on → Users → add owner@bidayah.store and partner@bidayah.store, each with its own password → register a Web app.
3. Put the web config and the WhatsApp number in `docs/config.js`. After both users exist, paste `firestore.rules` into the Firebase console and publish. Log in with the ID before the @ (owner or partner). Change password from the Report page.

## Launch day
The shop pages carry `<meta name="robots" content="noindex">` so search engines skip them before launch. Remove that line from index.html, shop.html, help.html and store.html on launch day.
