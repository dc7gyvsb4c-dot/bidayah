# BIDAYAH store

The BIDAYAH website (home, 3D store, fitting room, cart) and its order server.

- `server.ts`: a Bun server that serves `public/` and stores orders in SQLite (`$DATA_DIR/bidayah.db`).
- `public/owner.html` (open `/owner`): the owner's live order book, signed in with `OWNER_PASSWORD`.
- Environment variables: `OWNER_PASSWORD`, `WA_NUMBER` (store WhatsApp number with country code, digits only) and `DATA_DIR` (a persistent volume, `/data`).

Run locally: `OWNER_PASSWORD=secret bun run server.ts`
