# Shivang Studio on Spark

Deploy this release as a pair from a clean checkout. Deploy both Hosting and rules together. Refresh any open About tabs after deployment.

    firebase deploy --project shivang-studio --only firestore:rules,hosting

## Owner moderation

Valid new submissions publish immediately. Keep project access restricted to the owner. Website accounts cannot moderate posts. In Firestore > Data > guestbook, remove publishedAt to hide a note or add a timestamp to restore it. Older pending notes stay hidden until given a timestamp. Reports are private under guestReports with the same document ID. Reports do not automatically hide posts. The console is privileged, so do not add private fields to a public note.

The public feed loads 12 most recent public posts on opening the book. The guestbook accepts one post per minute per Firebase user and one per ten seconds globally. A post costs three writes. These limits cannot prevent all quota abuse or guarantee availability. App Check requires separate provider registration, client integration and enforcement. Do not enforce it before the deployed client is verified.

Interview practice is in memory. Save a backup before leaving if needed. Delete legacy data on shared devices using Delete all local study data. Exported files may contain private excerpts.

Coffee links send visitors to their UPI app. The displayed limits apply to this UI only. Never rely on a return link or screenshot as confirmation. Verify receipts in your bank account.

## Rebuild

    npm ci --prefix build
    build/node_modules/.bin/esbuild build/guest.js --bundle --minify --outfile=public/about/guest.js
    build/node_modules/.bin/esbuild build/coffee.js --bundle --minify --outfile=public/about/coffee.js

Use a fresh local Firestore emulator with demo-studio on port 8787 and the checked-in rules for node build/check.mjs. Never run this test against production. Earlier AWS files are inactive.
