# Website changes

Before replacing or substantially reworking a website version, preserve it in a uniquely named, dated folder under `archive/`. Rename/move the existing page into that folder and copy its local dependencies so the previous version remains usable. Never overwrite earlier archives. This is the owner's standing preference.

The current public homepage is a simple, single-page business card for Peregrine, a revenue operations consulting agency. Services: CRM work, data analytics, marketing, sales, custom software, and agentic workflows. Contact: griffin@peregrine.dev, 435-922-5385, and LinkedIn (https://www.linkedin.com/in/griff-codes/). RCS is no longer the homepage focus.

The current page uses direct email and telephone links. The archived RCS page uses Formspree endpoint `xdeknwgo`, whose receiving inbox has not been verified. Only add a contact form when its delivery to griffin@peregrine.dev is confirmed.

The homepage opens with a short "Would you rather…" intro (make more money, stress less, have more time, predict the future). After a pick it says "Oh wait. With Peregrine, you can do all four.", lights up all four, then fades to the business card. A skip link is available until an option is picked; after that the animation plays through. Visitors without JavaScript see the card directly.

The homepage background is a canvas animation of outlined grid tiles in two corners, inspired by Render's sign-in page. It respects `prefers-reduced-motion` and stays out from behind the main text.
