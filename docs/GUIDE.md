# How KrishiKare works, from zero

Read this with the project open in VS Code. You don't need to know any of it already.

## The three parts

Think of a restaurant.

| Part | In the restaurant | In this project | Folder |
| --- | --- | --- | --- |
| Frontend | The dining area guests see | React pages in the browser | `client/` |
| Backend | The kitchen | Node.js and Express | `server/` |
| Database | The store room | MongoDB | not a folder, it runs separately |

The frontend never touches the database. It asks the backend, and the backend decides what is allowed. The set of requests the backend understands is called an **API**. Each one is an **endpoint**, such as `GET /api/products`.

## Words you will meet

- **React**: a tool for building pages out of reusable pieces.
- **Component**: one such piece. `ProductCard.jsx` is written once and shown for every product.
- **State**: what a component remembers, such as the text in the search box. You will see `useState`.
- **Node.js**: runs JavaScript outside the browser, so the server can use it too.
- **Express**: a small toolkit for Node.js that matches a request to the function that answers it.
- **Mongoose**: describes what each kind of record must look like and talks to MongoDB.
- **npm**: downloads the code other people have shared. `package.json` lists what this project uses.
- **Middleware**: a check every request walks through before it is answered.

## Follow one order through the code

This is the best way to understand the whole project. Open each file as you go.

1. **You press "Place order".** `client/src/pages/Cart.jsx`, function `placeOrder`. It sends the product ids, quantities and address.
2. **The request leaves the browser.** `client/src/lib/api.js`. Every request in the site goes through this one function.
3. **The server receives it.** `server/src/app.js`. The request passes the security headers and the rate limit, then `loadUser` works out who you are.
4. **Is this person a buyer?** `server/src/middleware/auth.js`, function `allow`. A farmer is refused here with error 403.
5. **Is the data sensible?** `server/src/middleware/validate.js`. An empty address is refused here with error 400.
6. **The stock is taken.** `server/src/routes/orders.js`, the first route. MongoDB checks and reduces the stock in one step.
7. **The orders are saved.** Same route: one per farmer, with prices read from the database.
8. **The answer comes back.** `Cart.jsx` empties the cart and opens the orders page.

## Where things are

```
client/src
  App.jsx        which page belongs to which web address
  pages/         one file per page; farm/ and admin/ hold the private areas
  components/    reusable pieces: buttons, cards, forms, charts
  lib/           shared helpers: API calls, login, cart, formatting
  styles/        colours and layout, all in main.css
server/src
  index.js       starts everything
  app.js         puts the server together
  routes/        the endpoints, one file per subject
  models/        the shape of each kind of record
  middleware/    checks: who are you, is this valid, what if it fails
  lib/seed.js    creates the sample data
server/test/     the automated tests
```

## How logging in works

1. When you register, your password is scrambled with **bcrypt** and only the scrambled form is saved. It can't be turned back, so even the site's owner can't read it.
2. When you log in, the server signs a **JWT**. It works like a wristband at an event: it says who you are, and it can't be forged without the server's secret key.
3. The browser keeps the wristband in an **httpOnly cookie** and shows it with each request. Code on the page can't read that kind of cookie.
4. **Role-based access** means each route checks your role: farmer, buyer or admin.

## Small changes to try first

1. Change the headline in `client/src/pages/Home.jsx`.
2. Change `--marigold` at the top of `client/src/styles/main.css` and watch the whole site follow.
3. Add a product to the list in `server/src/lib/seed.js`, then restart `npm run dev`.
4. Add a crop to a plan in `server/src/constants.js`.

## Questions an interviewer may ask

Say these in your own words, and open the file while you practise.

**What happens if two buyers want the last item?**
Checking the stock first and reducing it afterwards would let both through. The update has the condition inside it (`stock: { $gte: quantity }`), so MongoDB runs it as one step and the second buyer gets "Only 0 left". See `routes/orders.js`.

**What if the third item in a cart is sold out?**
The stock taken for the first two is put back in the `catch` block. A MongoDB transaction would be the stricter choice, because it also covers the server crashing halfway.

**Why copy the farmer's name onto every product?**
The market page is read far more often than a farmer changes their name. Copying avoids a second lookup per page. The cost is that old products keep the old name if a farmer changes it.

**What is an index, and how did you check that it helps?**
It works like the index of a book, so MongoDB doesn't read every product. `npm run bench` compares both designs on 20,000 products.

**Why a cookie and not localStorage for the token?**
If someone managed to inject a script, it could read localStorage. It can't read an httpOnly cookie.

**Isn't hiding pages in React enough for security?**
No. Anyone can call the API directly, so the server checks every request. `ProtectedRoute` only saves people from landing on a page they can't use.

**What would you improve next?**
Real payments through a provider such as Razorpay, photo uploads, email confirmation, and transactions at checkout.
