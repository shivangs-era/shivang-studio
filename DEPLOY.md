# Shivang Studio on Firebase Spark

Use a dedicated Spark project with no billing account. Register a web app, enable Anonymous and Email/Password sign-in, and initialize the default Firestore database in production mode. Use classic Firebase Hosting. App Hosting, Functions and Storage are unnecessary.

The checked-in public folder is ready for Hosting. After confirming the destination is dedicated to this portfolio, deploy the database rules first, then the site.

    firebase deploy --project PROJECT_ID --only firestore:rules
    firebase deploy --project PROJECT_ID --only hosting

The About page loads public web configuration from /__/firebase/init.json on Firebase Hosting. Test posting a doodle and reading it in a separate browser. Check login, signup and logout. Reports appear in guestReports with the same document ID as the note. Only trusted project administrators should moderate through the console. Remove unwanted posts from guestbook. Keep repository and project write permissions restricted to the owner.

The latest 30 posts appear when opening the book. A post and its cooldown record are written together. The 30 second interval applies per user ID. Anonymous sessions can be recreated, so this does not eliminate abuse. Public text and drawings are visible immediately. No account emails are included in public notes. The Interview Lab stays local.

To rebuild the browser bundle after editing build/guest.js, run from the repository root:

    npm ci --prefix build
    build/node_modules/.bin/esbuild build/guest.js --bundle --minify --outfile=public/about/guest.js

The About page uses SHA-256 hashes for inline scripts. Update those hashes after changing inline code. Earlier AWS files are historical and unused by Firebase.
