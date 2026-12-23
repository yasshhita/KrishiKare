# KrishiKare

An agri e-commerce platform where buyers order produce straight from farmers, and farmers rent machinery to each other by the day and insure their crops.

Built with React, Node.js, Express and MongoDB.

![Home page](docs/home.png)

## Try it

Open the site and choose **Farmer**, **Buyer** or **Admin** under "Look around as". No sign-up is needed. All people, prices and policies are samples, and no real payments take place.

## What it does

| Role | Can do |
| --- | --- |
| Buyer | Search and filter the market, fill a cart from several farmers, check out, follow or cancel orders, review delivered produce |
| Farmer | List produce and machines, move orders from placed to delivered, rent machines, buy crop insurance and claim on it, see sales charts |
| Admin | Approve policies and claims, hide listings, suspend accounts, see platform totals |

## Engineering notes

- **No overselling.** Checking the stock and taking it is a single MongoDB update. A test sends 10 orders at once for the last 3 units, and exactly 3 succeed.
- **No double bookings.** The date clash check and the booking are also a single update.
- **Role-based access on the server.** Logins use a JWT in an httpOnly cookie. Each route states which roles may call it, and queries also match on the owner's id.
- **Prices are never taken from the browser.** Order totals and insurance premiums are worked out on the server.
- **Schema design, measured.** Farmer details are copied onto each product and the queries have matching indexes. On 20,000 products this cut the median time for one market page from 14.3 ms to 1.3 ms. Run `npm run bench` to repeat it. Results vary by machine.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5173. The first start takes a few minutes, because it downloads a temporary database. That database is filled with sample data and emptied when you stop the app. To keep your data, copy `server/.env.example` to `server/.env` and add a MongoDB address.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the website and the API, and reloads as you edit |
| `npm test` | Runs the 17 API tests |
| `npm run bench` | Repeats the database speed measurement |
| `npm run build` then `npm start` | Runs it the way it runs once deployed |

New to the code? Start with [docs/GUIDE.md](docs/GUIDE.md). To put it online, see [docs/DEPLOY.md](docs/DEPLOY.md).

## Credits

Produce pictures are from Microsoft's [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT licence). The typeface is [Anek](https://github.com/EkType/Anek) by Ek Type (SIL Open Font License).
