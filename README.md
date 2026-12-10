# Subeshi Fabrics (সুবেশী ফেব্রিক্স): fashion and lifestyle store

An online store for Subeshi Fabrics: three-pieces, sarees and party dresses; fabric by the yard and by the than (whole bolt); lace, matching pieces and tailoring supplies; and women's fashion accessories.

**Status: frontend only.** It follows the HomeBasket architecture (`ARCHITECTURE.md` is HomeBasket's document, kept for reference). The layout is the same, without `server/` for now. All data lives in the browser (`localStorage`), as in HomeBasket's GitHub Pages demo.

## Run

```bash
npm run install:all
npm run dev          # http://localhost:5174  (store)   http://localhost:5174/admin/  (back office)
npm run build        # production build in web/dist
```

## Layout

```
Subeshi Fabrics/
├─ web/      React app: storefront at /, back office at /admin (a separate chunk, loaded lazily)
└─ shared/   Types, catalog seed, business rules, in-browser demo backend, API client
```

| `shared/src/` | Role |
|---|---|
| `types.ts` | Product, Variant, Order, Measurements, Customer, Staff, … |
| `rules.ts` | Pure rules: pricing, coupons, delivery fees, half-yard quantities, order state machine, tailoring workflow |
| `data/catalog.ts`, `palette.ts`, `locations.ts`, `slides.ts` | 43 seed products in 8 categories, 25 colours, 18 fabrics, 64 districts |
| `db.ts`, `customerApi.ts`, `adminApi.ts`, `runtime.ts` | In-browser demo backend (a seed with 26 sample orders and 6 customers) |
| `remote.ts`, `index.ts` | With `VITE_API_URL` set, every API call becomes `POST <url>/<scope>/<method>`, the same contract as HomeBasket. The future server only has to implement the same methods. |

## What the store does

- **Categories:** Three-piece · Saree · Party dress · Fabric by the yard · Than · Lace & matching · Tailoring supplies · Women's accessories.
- **Units:** pieces, yards (from 1 yard, in half-yard steps) and thans (shows the per-yard price).
- **Tailoring:** unstitched three-pieces (৳950) and saree blouse pieces (৳450) can be ordered stitched. The customer enters measurements or picks a saved profile. The fee and tailoring days are added to the price and the delivery date.
- **Matching centre (`/match`):** pick a colour family or an exact shade to see every lace, orna, salwar piece, fabric, thread and churi in it. Product pages also suggest matching pieces.
- Bangla and English, with search that understands Banglish (`shari`, `thaan`, `les`).
- Bag with delivery zone (Dhaka ৳70, outside ৳130, free from ৳5,000) and coupons `SUBESHI10`, `FREESHIP`, `WEDDING1000`.
- Mobile number + OTP sign-in (demo code `1234`; demo customer `01712345678`), addresses, saved measurements, order history and tracking, cancellation.
- Cash on delivery (up to ৳30,000) or a mock bKash page (any 5-digit PIN; `00000` fails).

## Back office (`/admin`)

The demo sign-in is a staff picker. Each role sees different sections:

| Staff | Role | Sees |
|---|---|---|
| Sultana Begum | Owner | Everything |
| Rashed Karim | Manager | Dashboard, orders, tailoring, products, customers |
| Abdul Master | Tailor | Tailoring board |
| Mitu Akter | Packing & dispatch | Orders, tailoring board |

- **Dashboard:** today's orders, 7-day revenue, a 14-day chart, orders by status, low stock, top sellers.
- **Orders:** the status flow Placed → Confirmed → Tailoring → Packed → Shipped → Delivered. An order with stitched items cannot be packed until every item is READY. Cancelling or returning puts stock back.
- **Tailoring board:** Queue → Cutting → Stitching → Finishing → Ready, with the measurements on each card.
- **Products & stock:** edit names, prices, sale price, visibility and stock per variant.

"Reset demo data" in the store footer reseeds everything.

## Product photos

Products show a drawn picture until they have a photo. Drop photos into `web/public/products/` named `<product id>.jpg` (or `<id>--<colour>.jpg` for one colour; `-2`, `-3` for extra views). The dev server and build pick them up (`scripts/photos.mjs` writes `shared/src/data/photos.ts`). The file names and product ids are in [web/public/products/README.md](web/public/products/README.md).

## Next: backend

Add `server/` (Express + Sequelize + PostgreSQL), as in HomeBasket: implement `customerApi` and `adminApi` method for method, reuse `shared/src/rules.ts`, and set `VITE_API_URL=/api` (the Vite dev server already forwards `/api` to port 4100).
