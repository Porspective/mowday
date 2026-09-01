# Mowday — a builder's case study

Porter Robertson. Built solo, in public, repo history included.

## Why it exists

A lawn crew's whole day happens outside — mower running, truck loaded, hands full. Then the sun goes down and the second job starts: texting back the "do you mow small yards?" strangers, redoing tomorrow's route because a customer just canceled, trying to remember which house has the dog and which one wants the back yard skipped when it's wet. None of that lives anywhere except a sticky note, a notes app, or the owner's memory.

That's the actual cost this software is going after. Not "landscaping is hard" — the mowing part is fine, these are people who are good at their trade. It's that the only time they're not driving or cutting grass is also the only time they have to do the business's admin, and right now that admin is a phone number, a paper calendar, and whatever they can hold in their head. Mowday exists to take that second job off the evening.

## What it does

- **A new customer texts the business number.** Mowday answers, in the business's own voice, and gets them onto the schedule without the owner picking up the phone.
- **Every customer's recurring schedule lives in one place** — weekly or biweekly, service day, route order, and the property notes that actually matter (gate code, the dog, "skip the back yard when it's wet"). No more digging through old texts to remember.
- **Rain hits, one button fixes the day.** Push the remaining stops out 1, 2, or 3 days and the route rebuilds itself — nobody's manually re-texting eight customers by hand.
- **Quote requests land in an inbox, not a missed-call slip.** Nothing gets lost between "someone asked" and "someone followed up."

That's the whole app. No route-optimization dashboard, no payments module, no crew-management suite — a solo or small-crew operator running their week from a phone. Anything past that is a v2 conversation with an actual paying lawn company, not a guess made in advance.

## The tech

React + TypeScript + Vite on the front end, Supabase (Postgres, auth, and row-level security) on the back — free-tier infrastructure end to end, because a v1 tool for a solo lawn operator shouldn't carry a hosting bill. The security model is genuinely simple and genuinely real: the owner account can read and write everything, an anonymous visitor can only *insert* — a quote request, a booking text — never read anything back. That's the entire trust boundary, and it's enforced by the database, not just a login screen.

The texting front door runs on a real business phone number through Twilio, going through standard carrier (A2P 10DLC) registration for compliant business texting — the same process any legitimate business-texting product has to clear before it can message customers at volume. That paperwork is not the interesting part of the product, but skipping it is how texting products get shut down, so it's not skipped.

The repo has been public since the first commit. What's live right now: the landing page and the text-in booking line. The scheduling core — the piece that actually runs an owner's week — is the part currently being built, in the open, against the spec in `docs/mowday-spec.md`.

## Current go-to-market

No app store, no inbound funnel yet — this sells the way a lot of first customers get found: direct outreach to businesses that already have the problem. Two channels, running in parallel:

- **Cold email** to lawn, landscaping, and tree companies across the Oklahoma City metro (Norman, Edmond, Moore, Ardmore, and out to Tulsa) — the same operators already showing up in hands-on research of what these businesses actually deal with day to day.
- **A phone rep** working a call list of the same region, smallest operators first. The pitch is two questions and then listening — let the owner describe their own rain day, because they'll say the pain better than any script would.

Pricing is per crew, not a flat SaaS tier: $500/crew/month standard, $250/crew/month locked in for early ("founding") customers, and the price is cut in half every December through February — because a lawn business's revenue is seasonal and a flat year-round bill isn't an honest match for that. First two weeks are free, no card required, so an owner can run it against a real week before paying anything.

The plan on purpose: close a handful of the smallest operators first, get real case studies out of them, and only then go pitch the bigger regional companies where per-crew pricing has more room to work.
