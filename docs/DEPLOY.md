# Mowday landing page — deploy

The static site lives in `docs/`. No build step is needed. Serve the site from the repository root with `python3 -m http.server 4783 --bind 127.0.0.1 --directory docs`.

- Keep the four HTML pages, `style.css`, `site.js`, and `assets/` together. Asset paths are relative so the site works under `/mowday/`.
- The phone conversation, route changes and crew price calculator run locally. They do not create bookings or send texts.
- Early access requests go to the email address shown on the site. The visitor sends the request from their own mail app. The site does not store contact details.
- GitHub Pages serves the site at https://porspective.github.io/mowday/. After deploying, verify the home, booking, privacy and terms pages, the route demo and the email link.
