# IIT Roorkee Seat Reservation (mobile prototype)

    npm install
    npm run dev      # http://localhost:3000  (open in mobile view)

Demo: use any enrolment from the class list (22110001–22110042, e.g. 22110033 for Shivam Bhandari).
Numbers not in the roster open the "Not Found" screen.

## Shared live occupancy (Firebase Firestore)

Classroom occupancy lives in Firestore (`classrooms/classroom-a`), so it works on **Vercel** and any device on the internet. Check-in uses a Firestore transaction so two students cannot take the same chair. The app listens with `onSnapshot`, so Available / Occupied and the seat map update live. `localStorage` only remembers your current screen, not the classroom.

Publish the included Firestore rules to prevent bulk resets. Each update can affect at most one chair and one enrollment. Enrollment lookup does not authenticate students or verify ownership of a reservation.

### 1. Create a Firebase project

1. Open [Firebase Console](https://console.firebase.google.com/) → Add project.
2. Build → **Firestore Database** → Create database (start in **test mode**, then paste `firestore.rules`).
3. Project settings → Your apps → **Web** app → copy the config keys.

### 2. Local env

Copy `.env.example` to `.env.local` and fill in:

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

Restart `npm run dev`. The home **Live** badge turns green when Firestore is connected.

Publish rules (CLI): `firebase deploy --only firestore:rules`  
Or paste `firestore.rules` in Firestore → Rules.

### 3. Vercel

Add the same `NEXT_PUBLIC_FIREBASE_*` values in Vercel → Project → Settings → Environment Variables, then redeploy.

Anyone with the Vercel URL can see the same classroom occupancy.
