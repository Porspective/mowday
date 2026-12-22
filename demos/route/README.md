# Mowday rain delay

I wanted to see what would happen if the same booking came through twice and then it rained. I used one fictional hedge trim, MW-018. The final route should have no Friday visit and one Saturday visit.

## Run the test

Use Node 24 or newer with npm. In a fresh checkout, run these commands from this folder.

```sh
npm ci --ignore-scripts
node test.mjs
node test.mjs --schedule
```

The second test waits until the next UTC minute. Croner runs one job and stops. It replaces result.json with the new run. Both tests use a temporary SQLite database and a loopback HTTP server on a free port. No customer data, messaging, credentials or system scheduler changes are involved.

## Follow the route

1. events.json contains the four POST bodies in delivery order.
2. route.mjs receives JSON at /bookings. A SQLite transaction records a new event and updates the booking together. The same event ID and contents get a successful response without another change. A changed payload reusing the same ID gets a conflict. Invalid dates get 422.
3. test.mjs checks both daily stop lists after every delivery. It closes the connection and runs the summary in another process so it has to read the saved route.
4. After the timed run the test removes the summary to simulate a missed run. The first retry rebuilds it. A second retry leaves the same single row in place.
5. result.json records the actual HTTP responses, scheduled and actual start times, and summary results. The [browser replay](https://porspective.github.io/mowday/replay.html) steps through that recorded example.

To inspect a persistent local database, run `node route.mjs seed demo.db`, followed by `node route.mjs report demo.db 2026-06-20`. Run the same report again and look for `"written":false`. The crontab.example file shows how a daily job differs from the accelerated test. It is not installed.

This local exercise assumes events arrive in order apart from retries. A public service would need authenticated requests, versioned updates, operational monitoring and a separate delivery policy.
