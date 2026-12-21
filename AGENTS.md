# Website changes

Before replacing or substantially reworking a website version, preserve it in a uniquely named, dated folder under `archive/`. Rename/move the existing page into that folder and copy its local dependencies so the previous version remains usable. Never overwrite earlier archives. This is the owner's standing preference.

The current public homepage is a simple, single-page business card for Peregrine, a revenue operations consulting agency. Services: CRM work, data analytics, marketing, sales, custom software, and agentic workflows. Contact: griffin@peregrine.dev, 435-922-5385, and LinkedIn (https://www.linkedin.com/in/griff-codes/). RCS is no longer the homepage focus.

The bottom of the homepage has a contact form (`#contact`, script in `contact.js`), which the "Contact Me" button in the header links to. It posts to Formspree endpoint `xdeknwgo`. The owner chose to publish it on 2026-12-21 before delivery to griffin@peregrine.dev was confirmed, so confirm that with a test submission.

The homepage opens straight to the business card. The earlier "Would you rather…" intro is kept in `archive/2026-12-21-would-you-rather-intro/` in case the owner wants it back.

`/projects` (`projects/index.html`) lists clients: company name, type of work, what was built, and a quote. Name a client only after they have given permission. Only publish quotes the client actually gave, as a `blockquote` with a `footer` after the tags; entries without a quote simply leave it out. Client logos are in `assets/clients/`. The same quotes also appear on the homepage in the "In their words" section above the contact form, so add new ones in both places.

`/about` (`about/index.html`) is the About Me page, with the owner's photo at `assets/griffin.jpg`.

The background of the homepage and `/projects` (`tiles.js`) is a canvas animation of outlined grid tiles in two corners, inspired by Render's sign-in page. It respects `prefers-reduced-motion` and stays out from behind the main text.

A falcon dive page transition was live briefly on 2026-12-21. The owner found it distracting, so it was removed and its files kept in `archive/2026-12-21-falcon-dive/`. Do not add page transitions back unless asked.

The falcon logo was tried in the header and beside the homepage headline on 2026-12-21. The owner had it removed, so that version is kept in `archive/2026-12-21-falcon-logo/`. Do not add it back unless asked.
