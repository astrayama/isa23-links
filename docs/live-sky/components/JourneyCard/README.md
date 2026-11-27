# JourneyCard

The email signup, the page's second job: an inline field with a pink arrow button.

**Provides:** the submit handler. It posts to the site's existing `/api/subscribe` route (Resend); this is a restyle, not a new backend.

**Rules:**
- Copy is fixed, word for word: title "Join the journey"; body "Occasional dispatches from the seeker: new episodes, software, and stray thoughts on science & spirit."
- The field is a `glass-inset` well with `hairline` border; placeholder in `muted`, typed text in `ink`.
- The arrow button is `brand-pink` with `on-pink`: the only pink besides Book and the Tarot dock button.
- After submit, swap the field for one `text-body` line ("You're in. Check your inbox.") in place. No modal.
