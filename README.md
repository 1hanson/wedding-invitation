# 1. Project Title

## Wedding Invitation

[![Deploy static content to Pages](https://github.com/1hanson/wedding-invitation/actions/workflows/pages.yml/badge.svg)](https://github.com/1hanson/wedding-invitation/actions/workflows/pages.yml)

A bespoke digital wedding invitation website for Sarah & Kenneth. It is a static, framework-free site that presents the celebration details, story, photos and RSVP in a single responsive experience.

---

## 2. Project Overview

This project is a single-page digital invitation for one specific couple. Guests are guided from the hero invitation through the celebration details, the couple's story, the day's schedule, seating information, a photo gallery and an RSVP form.

The site is built as plain HTML, CSS and JavaScript with no build step. Content is owned by the site owner; the original repository images are preserved, and the displayed photography uses owner-supplied photos. RSVP responses are stored permanently in Supabase rather than in the visitor's browser.

Because the configured wedding date is `3 June 2027`, the countdown displays live ticking days, hours, minutes and seconds until the celebration.

---

## 3. Features

- **Invitation experience** — hero section with the couple's names, date, location, navigation and call-to-action buttons.
- **Responsive design** — layout adapts from desktop to tablet and mobile breakpoints; the portrait hero becomes a full-width backdrop on small screens.
- **Animated interactions** — scroll-reveal animations, restrained desktop hero parallax, smooth scrolling, hover transitions and lightbox fades. All motion respects the visitor's reduced-motion preference.
- **Wedding countdown** — implemented with days, hours, minutes and seconds for a future date. With the configured date of `Thursday, 3 June 2027`, it ticks down to the celebration and falls back to a past-event message once the date has passed.
- **Couple's story** — a written story section paired with the supplied couple photograph.
- **Photo gallery and lightbox** — six supplied photos in neutral-labeled tiles. The lightbox supports previous/next navigation, arrow keys, Escape, focus trapping and focus restoration.
- **Event information** — ceremony and reception cards, dress code, a wedding-day timeline, seating information and a contact card with the phone number.
- **RSVP functionality** — form fields for name, email, attendance, number of guests, dietary requirements and a message. Includes inline validation, duplicate-email handling, loading state, repeated-submit guard, and clear error/success states.
- **Supabase integration** — RSVPs are inserted into a Postgres table through the Supabase REST API using the public publishable key. No responses are stored in `localStorage`.

---

## 4. Technologies Used

- HTML5
- CSS3: custom properties, Grid, Flexbox, media queries, animations and `backdrop-filter`
- Vanilla JavaScript: ES6+, `fetch`, `IntersectionObserver`, `matchMedia`
- Supabase: Postgres, REST API and Row Level Security
- GitHub Actions and GitHub Pages for static hosting
- Google Fonts: Alex Brush, Cormorant Garamond and Montserrat
- Python's built-in HTTP server for local preview, or any other static file server

There is no framework, package manager or build pipeline.

---

## 5. Project Structure

```text
wedding-invitation/
├── .github/
│   └── workflows/
│       └── pages.yml                 # GitHub Pages deployment workflow
├── assets/
│   └── images/
│       ├── hero.jpg                  # Original repository images
│       ├── couple-1.jpg
│       ├── gallery-1.jpg … gallery-6.jpg
│       ├── user-photos/              # Owner-supplied originals, photo-01 … photo-10
│       └── derived/                  # 480w and 720w JPEG derivatives
├── content/
│   └── site.config.js                # Site content and integration settings
├── supabase/
│   └── schema.sql                    # RSVP table, RLS policies and dashboard views
├── index.html                        # Page markup
├── styles.css                        # Styling and animation rules
├── script.js                         # Navigation, countdown, RSVP and lightbox behavior
└── README.md
```

The eight original repository images remain untouched. Ten owner-supplied photos are preserved in `assets/images/user-photos/`; eight are displayed, while `photo-09.jpg` and `photo-10.jpg` are retained but not currently rendered.

---

## 6. Getting Started

Clone the repository:

```bash
git clone https://github.com/1hanson/wedding-invitation.git
cd wedding-invitation
```

Serve it locally with Python:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

The page itself works without Supabase. RSVP submission requires the Supabase configuration described below.

---

## 7. Configuration

`content/site.config.js` is the central configuration object. It contains the site metadata, couple details, date, RSVP deadline, hero copy, event information, story, schedule, seating copy, contact details, footer text, asset paths, photo roles, gallery labels and Supabase settings.

Static copy is still authored in `index.html`. The config currently controls the countdown state, Supabase settings, asset roles and gallery metadata.

### Supabase configuration

The configuration block has this shape:

```js
supabase: {
    url: "<PROJECT_URL>",
    anonKey: "<PUBLISHABLE_OR_ANON_KEY>",
    table: "rsvp_responses"
}
```

Setup steps:

1. Create or open a Supabase project.
2. Run the full contents of `supabase/schema.sql` in the Supabase SQL Editor.
3. Copy the **Project URL** and the public **anon / publishable key** from **Project Settings → API**.
4. Set `supabase.url` and `supabase.anonKey` in `content/site.config.js`.
5. Keep `supabase.table` as `rsvp_responses` unless the schema was changed.

Never use a service-role key in client-side files. If placeholders remain, the form validates normally but shows a configuration message instead of a false success. No credentials or private keys are included in this README.

---

## 8. RSVP Database

The schema creates `public.rsvp_responses` with:

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | Primary key, generated with `gen_random_uuid()` |
| `guest_name` | `text` | Required, trimmed, 1–120 characters |
| `email` | `text` | Required, trimmed, basic email-format check |
| `attendance` | `text` | Must be `yes` or `no` |
| `attendees` | `integer` | Defaults to `1`, constrained to `1–4` |
| `dietary_requirements` | `text` | Optional, maximum 500 characters |
| `message` | `text` | Optional, maximum 2000 characters |
| `submitted_at` | `timestamptz` | Generated by the database with `now()` |

A unique index on `lower(email)` allows one response per email address. Additional indexes support attendance summaries, submission ordering and name searches.

### Row Level Security

Row Level Security is enabled. Anonymous visitors are granted `INSERT` only, guarded by a `WITH CHECK` policy that mirrors the form constraints. There are no anonymous `SELECT`, `UPDATE` or `DELETE` policies, so guest responses are not publicly readable or modifiable.

Two `security_invoker` views, `rsvp_dashboard_responses` and `rsvp_dashboard_summary`, are prepared for a future private dashboard. They have no grants for `anon` or `authenticated`.

### Submission workflow

The browser sends a `POST` request to:

```text
/rest/v1/rsvp_responses
```

It sends only the public anon/publishable key. The form shows success only after Supabase confirms the insert. Network failures, rejected inserts and duplicate emails produce explicit error messages; the form is reset only after success.

---

## 9. Image Optimization

Original assets are preserved:

- The eight original repository images under `assets/images/` were not modified.
- The ten owner-supplied photos under `assets/images/user-photos/` are byte-identical copies of the supplied files.

Optimized JPEG derivatives live in `assets/images/derived/` at `480w` and `720w`. Rendered images use `srcset`, `sizes`, intrinsic `width`/`height`, `loading="lazy"` where appropriate, and `fetchpriority="high"` for the hero. The lightbox opens the full-resolution original photo from `assets/images/user-photos/`.

Gallery captions and alt text are intentionally neutral, for example `Wedding photo 04`.

---

## 10. Responsive Design and Accessibility

- Layout breakpoints are defined at `992px`, `900px`, `480px`, and a short-viewport desktop rule.
- The hero changes from a split text/photo panel to a full-width backdrop on small screens.
- Gallery tiles use a `3:4` aspect ratio suited to the portrait photos.
- Form grids collapse to a single column on narrow screens.
- Navigation uses a toggle below `900px`, with `aria-expanded`, `aria-controls`, overlay dismissal, Escape support and scroll locking.
- Active navigation links receive `aria-current`.
- Form validation sets `aria-invalid` and moves focus to the first invalid field.
- Status messages use `role="status"` / `aria-live="polite"`.
- The lightbox is a modal dialog with focus trapping, focus restoration, `inert` background regions, and Escape / arrow-key controls.
- `:focus-visible` outlines are provided for keyboard users.
- A `prefers-reduced-motion` media query disables smooth scrolling and animation; scroll reveals and parallax are also skipped when reduced motion is preferred or `IntersectionObserver` is unavailable.

---

## 11. Deployment

This is a static site with no build step. A GitHub Actions workflow at `.github/workflows/pages.yml` deploys the repository root to GitHub Pages on a push to `main` and via manual `workflow_dispatch`.

To deploy a copy:

1. Push the code to the `main` branch of the target repository.
2. In repository **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Ensure the deploy workflow has `pages: write` and `id-token: write` permissions.
4. Run the workflow or push to `main`.

RSVP submissions will work after `supabase/schema.sql` has been applied and the Supabase URL/public key are configured in `content/site.config.js`.

---

## 12. Future Improvements

- **Private admin dashboard** — the database already prepares `rsvp_dashboard_responses` and `rsvp_dashboard_summary` views for viewing responses, total confirmed attendees, declined invitations, name search and export. The dashboard interface itself is intentionally not part of this version.

---

## 13. Author

**ALIEN DEV WORKS**

GitHub: [https://github.com/1hanson](https://github.com/1hanson)
