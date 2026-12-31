# OrbiCore

Single-page site for OrbiCore, a student-developed lithium-ion battery controller from OptiCell Aeronautics.

This project is self-contained. Do not publish it until the owner approves the final assets and copy.

## Run

```bash
npm install
npm run dev
```

The development server listens on `http://127.0.0.1:5173`.

```bash
npm run build
npm run preview
npm run lint
```

## Replace pending media and copy

Edit `src/content/site.ts`.

- `logoUrl`: official logo. Leave `null` to keep the text wordmark.
- `heroPrototypeImage`: final prototype photograph. Do not use a CAD render here.
- Story chapters 4 and 5: fill `body` and `image` when the final copy and photographs are supplied.
- Chapter 2 image: add the exact Transporter-17 launch photograph. Do not substitute another launch.
- Sreehitha portrait: set `photo` on that team entry.
- Timeline Programming and Prototype photographs: set `image` on those steps.
- Gallery: append new photographs to `galleryPhotos`.
- `demoYouTubeUrl`: final demonstration link. The orbital explainer stays in the Product section.
- Component photographs: set `image` and `imageCredit` on a part only after the photograph is verified for that exact component.
- `testResults`: leave `null` until measured results are approved for publication.

## Public assets

Web-ready files live in `public/media`. Original uploads used for conversion are kept in `source-assets` and are not required to run the site.

Do not place private engineering notes, design mockups, or internal screenshots in `public`.
