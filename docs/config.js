// BIDAYAH settings. Change these any time and push again.
window.BDY = {
  brand: "BIDAYAH",        // store name shown on every page (change it here if the name changes)
  tagline: "Every look is a beginning",
  email: "bidayahofficialstore@gmail.com",   // shown on the Help & contact page
  instagram: "bidayah.official",         // Instagram handle without @, e.g. "bidayah.store". Empty = link hidden
  address: "",             // seller address for the Contact page (needed by Indian e-commerce rules)
  freeOver: 1999,          // free delivery from this order total (₹). Must match the 3D store
  delivery: 49,            // delivery charge below that (₹)
  wa: "917306630358",   // store WhatsApp number with country code, digits only
  loginDomain: "bidayah.store",   // a login ID like "owner" signs in as owner@bidayah.store (no mail is ever sent there)
  names: { owner: "Anju", partner: "Shinu" },   // shown as "Good morning, Anju" after login
  teamHashes: [                    // SHA-256 of each team login, so only these two can open the Orders and Report pages
    "e53a9f0fb3b797f2b22d5e5866b0339044ed1c375a97a0f52671acbf6ac05c3c",   // owner
    "c9ea52b671b3092e30ce2645c385f9bd0e89d5f0e6132aa2df4e8e441e698661"    // partner
  ],
  firebase: {            // Firebase web config (public by design; the Firestore rules protect the data)
    apiKey: "AIzaSyAJ0V1s5KxbjJ1dZm5rGnws_RA4s5ypZhk",
    authDomain: "bidayah-328f9.firebaseapp.com",
    projectId: "bidayah-328f9",
    storageBucket: "bidayah-328f9.firebasestorage.app",
    messagingSenderId: "67619909895",
    appId: "1:67619909895:web:e8d6ac34c5da54e5d355a2"
  }
};
