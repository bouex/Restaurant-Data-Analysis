# Lebanon Eats

A Beli-style restaurant ranking app for Lebanon. Add places you've actually
been to, rank them against each other through quick pairwise comparisons,
see how your list compares to everyone else's crowd score, and follow
friends to see what they're discovering.

## How ranking works

Beli-style, not star ratings:

1. Pick a bucket for a new place: **Liked**, **Fine**, or **Didn't like it**.
2. Answer a handful of "which did you prefer?" comparisons against places
   already in that bucket (binary search, so it's ~log₂(n) questions, not
   one per existing place).
3. The app places it precisely in your personal ranked list and derives a
   0–10 score from its position.

A restaurant's **crowd score** is the average of everyone's score for it.

## Project layout

```
server/   Node.js + Express + TypeScript API, PostgreSQL via Prisma
mobile/   React Native + Expo (TypeScript) app, Expo Router navigation
```

## Getting started

### 1. Server

```
cd server
cp .env.example .env   # fill in JWT_SECRET, DATABASE_URL, (optionally) GOOGLE_PLACES_API_KEY
npm install
npx prisma migrate dev
npm run dev             # http://localhost:4000
```

Needs a running PostgreSQL instance matching `DATABASE_URL`.

Run the test suite for the ranking algorithm:

```
npm test
```

### 2. Bootstrap restaurant data (optional but recommended)

The database starts empty. To seed it with real Lebanon restaurants via
Google Places:

1. In the Google Cloud Console, create a project, enable the **Places API
   (New)**, enable billing, and create an API key.
2. Put it in `server/.env` as `GOOGLE_PLACES_API_KEY`.
3. Run:
   ```
   cd server
   npm run import:places
   ```

Without this step you can still add restaurants manually from the app's
Search tab ("Can't find it? Add a new place").

### 3. Mobile app

```
cd mobile
cp .env.example .env    # set EXPO_PUBLIC_API_URL to your server's address
npm install
npm start
```

Scan the QR code with Expo Go (iOS/Android), or press `w` for the web
preview. If you're testing on a physical phone, `EXPO_PUBLIC_API_URL` needs
to be your computer's LAN IP (not `localhost`) so the phone can reach the
API — e.g. `http://192.168.1.23:4000`.

## Known MVP limitations

- Adding a restaurant manually from the app doesn't have a map picker yet,
  so latitude/longitude default to `0,0` for user-submitted places (Google
  Places imports get real coordinates).
- Restaurant detail doesn't yet show *which* friends ranked a place, only
  the crowd average — the follow graph and feed are in place, this is a
  natural next screen to add.
- No push notifications for new followers/activity yet.
