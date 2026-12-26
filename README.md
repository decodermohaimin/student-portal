# Student Portal (Demo)

A front-end university student portal built with plain HTML, CSS and JavaScript. No framework, no build step, no external libraries.

> Demo project with sample data. It is not the official website or record of any university.

**Live demo:** _add your Vercel link here_

**Demo login:** ID `DEMO-2023-001`, password `demo123`

The site has two modes. With `js/config.js` empty it runs as a demo in the browser. With a Supabase project connected it has real accounts, a database and an admin panel.

## Screenshots

| Dashboard | Results |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Results](docs/screenshots/result.png) |

| Academic calendar | Payments |
| --- | --- |
| ![Calendar](docs/screenshots/calendar.png) | ![Payments](docs/screenshots/payments.png) |

| Login | Mobile |
| --- | --- |
| ![Login](docs/screenshots/login.png) | <img src="docs/screenshots/mobile.png" alt="Mobile view" width="240"> |

## Features

**Academics**
- Semester registration with section choice, fee estimate and confirmation
- Class routine, semester schedule, course structure and teacher evaluation
- Transcript and semester-wise results
- CGPA calculator
- Notice board and monthly academic calendar

**Finance**
- Payable list, payment history, financial summary and details
- Simulated payments (no real money)
- CSV export

**General**
- PDF download with student details and a "DEMO - NOT VALID" watermark
- Global search, table search and sorting
- Bangla and English interface (partial Bangla)
- Installable on phone and desktop (PWA), works offline after the first visit
- Dark mode and responsive layout with mobile navigation
- Browser back button and refresh support

**Online mode (optional)**
- Email and password sign-in
- Results, fees, payments and notices come from the database
- Admin panel (`admin.html`) to publish notices and edit students, grades, fees and payments
- Row Level Security: a student can read only their own records and can change only their phone and address

## Built with

- HTML, CSS, vanilla JavaScript
- `localStorage` and `sessionStorage` for saved data
- Supabase (Auth and Postgres) through its REST API, for online mode
- Inline SVG icons
- A small hand-written PDF generator

## Project structure

```
index.html          page skeleton
css/style.css       all styles
js/helpers.js       icons, formatting
js/data.js          sample courses, results, fees, dates
js/state.js         saved state and calculations
js/pages.js         page rendering and menu
js/pdf.js           PDF download
js/tables.js        table search and sort
js/features.js      notices, calendar, CGPA calculator
js/i18n.js          Bangla / English
js/app.js           search, routing, events
js/pwa.js           install button, offline support (loads last)
js/config.js        Supabase URL and publishable key (empty = demo mode)
js/api.js           Supabase requests
js/backend.js       online mode for the student portal
admin.html          admin panel page
js/admin.js         admin panel
supabase/schema.sql database tables and access rules
sw.js               service worker
manifest.webmanifest  app name and icons
icons/              app icons
docs/screenshots/   images used in this README
```

The scripts share one global scope, so keep the order of the `<script>` tags in `index.html`.

## Run locally

Open `index.html` in a browser. To try install and offline mode, serve the folder instead, for example `python3 -m http.server`, and open `http://localhost:8000`.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Set the framework preset to **Other**, leave the build command empty, and deploy.

## Set up online mode

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste all of `supabase/schema.sql` and run it once.
3. In **Authentication → Sign In / Providers**, turn off **Allow new users to sign up**.
4. In **Authentication → Users**, add a user for yourself and one for each test student (tick auto confirm).
5. Make yourself admin in the SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```
6. Copy the project URL and the **publishable** key into `js/config.js`. Never put a secret or `service_role` key there.
7. Deploy, open `/admin.html`, choose **Students**, and use **Load sample data for this student**.

Use made-up data only. This is a demo project, not a system for real student records.

## Limitations

- In demo mode there is no server. Login is for show only, the demo password is visible in the code, and data stays in one browser.
- In online mode, course registration, teacher evaluation, credential requests and the profile photo are still saved only in the browser.
- Students cannot pay online. The admin records each payment.
- Course list, semester dates, routine and dashboard deadlines are fixed in the code, not edited from the admin panel.
- Accounts are created and deleted in the Supabase dashboard, not in the admin panel.
- Online mode needs an internet connection.
- PDFs are in English.
