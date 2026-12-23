# Putting KrishiKare online, for free

"Deploying" means running the project on a computer that is always reachable from the internet, instead of on your laptop. You need three free accounts, all of which you create yourself:

- **GitHub** keeps the code, and recruiters can read it there.
- **MongoDB Atlas** keeps the database.
- **Render** runs the server and gives you the web address.

## 1. Put the code on GitHub

1. Sign in at [github.com](https://github.com) and create a new empty repository named `krishikare`.
2. In VS Code, open the `krishikare` folder. Choose **Terminal > New Terminal**.
3. Run these one at a time. Replace `YOUR-NAME` with your GitHub name.

```bash
git init -b main
git add .
git commit -m "Build KrishiKare"
git remote add origin https://github.com/YOUR-NAME/krishikare.git
git push -u origin main
```

If the first command says git is not found, install it from [git-scm.com](https://git-scm.com) and reopen VS Code.

## 2. Create the database

1. Sign up at [mongodb.com/atlas](https://www.mongodb.com/atlas) and create a **Free** cluster. Pick a region near Singapore, because the server will run there.
2. Create a database user with a generated password made only of letters and numbers. Save the password somewhere private.
3. Under network access, allow access from anywhere (`0.0.0.0/0`). Render's free servers don't have one fixed address, so the password is what protects the database.
4. Choose **Connect**, then **Drivers**, and copy the connection string. Put your password in place of `<db_password>`, and add `krishikare` after the `/`:

```
mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/krishikare?retryWrites=true&w=majority
```

Never put this string in the code, on GitHub or in a chat. Anyone who has it can read and delete your data.

## 3. Start the server

1. Sign up at [render.com](https://render.com) with your GitHub account.
2. Choose **New > Blueprint** and pick the `krishikare` repository. Render reads `render.yaml` and fills in the settings.
3. Paste the connection string when it asks for `MONGODB_URI`, then apply.
4. After a few minutes you get an address ending in `.onrender.com`. The first start adds the sample data.

From then on, each `git push` updates the site.

## Good to know

- **The first visit can be slow.** Render's free plan puts a site to sleep after 15 minutes without visitors, and waking it takes about a minute. Open your link shortly before an interview.
- **Atlas pauses an idle free database after 30 days.** Resume it from the Atlas website.
- **To reset the demo data**, put the connection string in `server/.env` on your computer and run `npm run seed -- --yes`. This erases everything in the database first.

## If something goes wrong

| What you see | Likely cause |
| --- | --- |
| `Missing environment variable: MONGODB_URI` in the Render log | The connection string was not filled in. Add it under Environment. |
| `bad auth` in the log | The password in the connection string is wrong. |
| `Could not connect to any servers` | Access from anywhere is not allowed yet in Atlas. |
