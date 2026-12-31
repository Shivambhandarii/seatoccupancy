# IIT Roorkee Seat Occupancy

A mobile-first app for checking seat availability and reserving a chair in Classroom A at IIT Roorkee. Students can see which of the **40 seats across 15 tables** are free before they arrive.

**[Open the live app](https://seatoccupancy-y4rf.vercel.app/)**

## How it works

1. Check the live count of available and occupied seats.
2. Enter your eight-digit enrollment number and verify your student details.
3. Choose a chair on the classroom map and tap **Confirm Check-in**.
4. View your chair, table, check-in time and elapsed time. Tap **Check Out & Release Seat** when you leave.

Returning students can enter the same enrollment number to reopen an active reservation. Going back to the home screen keeps the seat reserved.

## Reservation rules

- **One seat per student.** Each enrollment number can hold one active reservation.
- **Live availability.** Firestore updates the map across devices. If two students confirm the same chair, only one check-in succeeds.
- **Daily release.** Reservations expire at midnight IST. A check-in at 11:55 PM lasts up to five minutes. A check-in at 12:00 AM belongs to the new day and survives the previous day’s cleanup.

## Built with

Next.js 14, React, TypeScript, Tailwind CSS, Cloud Firestore and Vercel.

## Run locally

Use Node.js 20 or 22, npm and a separate Firebase project for testing.

```bash
git clone https://github.com/Shivambhandarii/seatoccupancy.git
cd seatoccupancy
npm ci
```

1. In the [Firebase console](https://console.firebase.google.com/), register a web app and create a Cloud Firestore database.
2. Copy [`.env.example`](.env.example) to `.env.local`. Fill in all six `NEXT_PUBLIC_FIREBASE_*` values from your web app configuration.
3. In **Firestore Database → Rules**, publish the contents of [`firestore.rules`](firestore.rules) to your test project.
4. Run `npm run dev` and open [localhost:3000](http://localhost:3000). The **Live** badge indicates that the app has received an occupancy update.

To test synchronization, open two browser windows with separate profiles. Use two different entries from the [class roster](lib/data.ts) and try selecting the same seat. After one check-in succeeds, the chair should appear occupied in the other window.

## Deployment

Import the repository into Vercel, add the six Firebase variables and set a private `CRON_SECRET` for production. Redeploy after changing environment variables. Publish Firestore rules separately through Firebase.

[Vercel Cron](vercel.json) calls the [cleanup route](app/api/expire-seats/route.ts) daily at 18:30 UTC (midnight IST). The map shows expired seats as available at midnight and can request cleanup if the scheduled job runs late. The first scheduled expiry is January 1, 2027, IST.

> **Prototype limitation** The [roster](lib/data.ts) is bundled with the app, and the included rules allow public reads of classroom occupancy. An enrollment number alone does not prove identity. Use sample data for testing and add authentication and reservation ownership checks before wider use.

---

Built by [Shivam Bhandari](https://github.com/Shivambhandarii) · [Portfolio](https://shivam-portfolio-khaki-iota.vercel.app/)
