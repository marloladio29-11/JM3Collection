# LUMÉ Jewelry: inquiry-based online store

Static site (HTML, CSS, JavaScript). No build step.

## Before you publish
1. Open `script.js` and set `WHATSAPP_NUMBER` (country code + number, digits only, e.g. `639171234567`).
2. Edit the `PRODUCTS` list in `script.js` to change names, categories and prices (₱).
3. Replace the contact email in `index.html`.

## Add real product photos
Put images in `assets/`, then in `script.js` replace `ART[p.type]` inside `renderProducts()` and `renderCart()` with `<img src="assets/${p.img}" alt="${p.name}">`, and add an `img` field to each product.

## Publish
**GitHub:** create a repository, upload all files (or `git init`, `git add .`, `git commit`, `git push`).
**Netlify:** Add new site > Import from Git > pick the repo. Leave build command empty and publish directory as `/` (root). Or drag the folder onto app.netlify.com/drop.

## Note
Orders are inquiries sent through WhatsApp. No payments are processed. Add a gateway (PayMongo, Maya, GCash) later if needed.
