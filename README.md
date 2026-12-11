# BIDAYAH store

Static site on GitHub Pages (folder `docs/`) with orders stored in Firebase Firestore (free Spark plan).

- `docs/index.html` – home page
- `docs/store.html` – 3D store, cart, order + payment (UTR + code) screen
- `docs/owner.html` – owner order list (Google sign-in, owner Gmail only)
- `docs/config.js` – WhatsApp number, owner Gmail, Firebase web config
- `firestore.rules` – security rules (paste into Firebase console → Firestore → Rules)

## Security
- Customers can only create a new order and read their own order by its secret 24-character key.
- Only the owner Gmail (verified) can list, change or delete orders and see payment codes.
- A customer can mark an order paid only after the owner confirms it, and only with the right 4-digit code.
- The Firebase web config in `config.js` is public by design; the rules are what protect the data.

## Setup
1. Repo Settings → Pages → Deploy from branch `main`, folder `/docs`.
2. Firebase console: create project → Firestore (production mode) → Authentication → Google → add `<user>.github.io` to Authorized domains → register a Web app.
3. Put the web config, the SHA-256 of the owner Gmail and the WhatsApp number in `docs/config.js`. Paste `firestore.rules` into the Firebase console with OWNER_GMAIL replaced by the owner Gmail, and publish. The Gmail is kept out of this public repo.
