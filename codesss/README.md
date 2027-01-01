# 2026 → 2027 · A Journey of Memories & New Year Wishes

A New Year greeting website. A visitor enters their name, watches a 60-second
photo passage from 2026 into 2027, then makes a wishing card in English and
Malayalam for their best friend and sends it. An admin page shows who visited
and which wishes were made.

## What it does

- **Entry screen** — the visitor enters their name to begin.
- **Logo intro and slideshow** — a short logo animation, then ten photo scenes
  over 60 seconds with captions. Next / Previous buttons, tap areas and swipe
  let the visitor move between scenes; "Skip to Wish" jumps ahead.
- **Wishing Studio** — the visitor enters their best friend's name and a card
  is drawn live with the bilingual message. One "Send Wish" button opens the
  device's share sheet with the card image, both messages and the site link.
  Where there is no share sheet, it offers WhatsApp, copy and save instead.
- **Admin page** — visitor and wish counts, a 14-day trend, both logs with
  search, and CSV export.

Built with Next.js (App Router), React, Tailwind CSS, PostgreSQL and Drizzle
ORM. The slideshow photographs are loaded from Unsplash.

## Run it on your computer

You need Node.js 20.9 or newer and a PostgreSQL database.

1. Install the packages:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in the settings below.

3. Create the database tables (use your own database address):

   ```bash
   npx drizzle-kit push --dialect=postgresql --schema=./src/db/schema.ts --url="YOUR_DATABASE_URL"
   ```

4. Start the site and open <http://localhost:3000>:

   ```bash
   npm run dev
   ```

## Settings

| Setting | What it is |
| --- | --- |
| `DATABASE_URL` | Connection string of your PostgreSQL database. |
| `ADMIN_PASSWORD` | Password for the admin page. While it is empty, the admin page stays locked. |
| `AUTH_SECRET` | Optional. A long random string used to sign admin sessions. If empty, `ADMIN_PASSWORD` is used instead. |

## Admin page

Open `/admin` and enter `ADMIN_PASSWORD`, or type the same password into the
name field on the first screen. The password is only ever checked on the
server.

## Putting it online

Any host that runs Next.js with a PostgreSQL database will work. Set the same
settings on the host, run step 3 once against the online database, then build
and start:

```bash
npm run build
npm run start
```

## Keep your password out of GitHub

`.env` and `.env.local` hold your password and are listed in `.gitignore`, so
git will not commit them. If you upload files through the GitHub website
instead, leave those two files out yourself.
