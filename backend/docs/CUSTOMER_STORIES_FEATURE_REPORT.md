# TANVO — Customer Stories, UGC & Social Proof ("Worn, Loved & Shared") Feature Report

## 1. Overview

The **Customer Stories & Community Showcase** feature (`Worn, Loved & Shared`) provides a full-stack, editorial social-proof gallery on the TANVO homepage, backed by MongoDB, Express, Cloudinary media storage, and a dedicated Admin Dashboard management interface.

It combines:
- Customer video testimonials (9:16 vertical format) from WhatsApp, Instagram, or direct admin uploads.
- Customer photographs with optional testimonials and Instagram attribution.
- Existing approved website `Review` records (including `isVerifiedPurchase` status derived from order records, without duplicating database records).

---

## 2. Files Created & Modified

### Backend
- **Created** `backend/src/models/CustomerStory.js` — Mongoose schema, consent pre-save guard, and query indexes.
- **Created** `backend/src/controllers/customerStoryController.js` — Storefront and Admin controllers, Cloudinary upload/optimization/cleanup helpers, and `Review` integration.
- **Created** `backend/src/routes/customerStoryRoutes.js` — Public (`publicCustomerStoryRouter`) and admin-protected (`adminCustomerStoryRouter`) Express routers.
- **Modified** `backend/src/middleware/upload.js` — Added `uploadStoryMedia` (supports images up to 10MB and videos up to 50MB) and `handleStoryUploadError`.
- **Modified** `backend/src/server.js` — Mounted `/api/customer-stories` and `/api/admin/customer-stories`, and added `PATCH` to CORS allowed `methods`.

### Frontend
- **Created** `frontend/pages/sections/CustomerStories.tsx` — Storefront editorial horizontal gallery section with continuous scroll, pause/play and prev/next controls, keyboard/touch support, and on-demand 9:16 video modal playback.
- **Created** `frontend/pages/admin/AdminCustomerStories.tsx` — Admin Dashboard management UI for creating, uploading, previewing, filtering, reordering, publishing/unpublishing, editing, and deleting customer stories.
- **Modified** `frontend/pages/Home.tsx` — Integrated `<CustomerStories />` after `<BrandStorySection />`.
- **Modified** `frontend/pages/Admin.tsx` — Added **Customer Stories** (`/admin/customer-stories`) to the admin sidebar navigation.
- **Modified** `frontend/App.tsx` — Registered `<Route path="customer-stories" element={<AdminCustomerStories />} />` under the protected `/admin` routes.

---

## 3. Database Schema (`CustomerStory`)

Defined in `backend/src/models/CustomerStory.js`:

| Field | Type | Notes |
| --- | --- | --- |
| `contentType` | `String` | Required; enum: `'video'`, `'image'`, `'review'` |
| `source` | `String` | Required; enum: `'instagram'`, `'whatsapp'`, `'admin'`, `'website'` |
| `customerName` | `String` | Trimmed, max 100 chars |
| `instagramHandle` | `String` | Trimmed, max 60 chars |
| `caption` | `String` | Trimmed, max 500 chars |
| `mediaUrl` | `String` | Cloudinary delivery URL |
| `thumbnailUrl` | `String` | Poster / thumbnail URL |
| `cloudinaryPublicId` | `String` | Stored for asset replacement & deletion cleanup |
| `cloudinaryResourceType` | `String` | `'image'`, `'video'`, or `''` |
| `product` | `ObjectId` | Optional ref to `Product` |
| `review` | `ObjectId` | Optional ref to `Review` |
| `rating` | `Number` | Optional `1`–`5` |
| `consentGranted` | `Boolean` | Default `false` |
| `consentDate` | `Date` | Recorded consent timestamp |
| `consentMethod` | `String` | `'whatsapp'`, `'instagram_dm'`, `'email'`, `'written'`, `'website_terms'`, `'other'`, `''` |
| `isPublished` | `Boolean` | Default `false` |
| `isFeatured` | `Boolean` | Default `false` |
| `displayOrder` | `Number` | Default `0` |
| `createdAt` / `updatedAt` | `Date` | Mongoose `timestamps: true` |

### Indexes & Validation
- Compound indexes on `{ isPublished: 1, displayOrder: 1, createdAt: -1 }` and `{ source: 1, isPublished: 1 }`.
- Pre-save hook rejects saving with `isPublished: true` if `consentGranted` is `false`.

---

## 4. API Endpoints

### Public Storefront
- `GET /api/customer-stories`
  - Query params: `page` (default `1`), `limit` (default `20`, max `40`).
  - Returns stories where `{ isPublished: true, consentGranted: true }`, sorted by `isFeatured: -1, displayOrder: 1, createdAt: -1`.
  - Explicitly strips `consentGranted`, `consentDate`, `consentMethod`, `cloudinaryPublicId`, and `cloudinaryResourceType`.
  - On `page=1`, appends approved `Review` documents (`status: 'approved'`) not already linked via `CustomerStory.review`, preserving `isVerifiedPurchase` from the `Review` model.

### Admin Protected (`protect` + `admin` middleware)
- `GET /api/admin/customer-stories` — Paginated list with filters (`source`, `contentType`, `isPublished`, `consentGranted`).
- `POST /api/admin/customer-stories` — `multipart/form-data` (`media`, optional `thumbnail`) or JSON; uploads to Cloudinary (`tanvo/customer-stories`), generates optimized delivery URLs and video JPG posters, and enforces consent before publishing.
- `PUT /api/admin/customer-stories/:id` — Updates metadata/consent/publication status and replaces Cloudinary media if a new file is uploaded (destroying the old asset).
- `PATCH /api/admin/customer-stories/:id/publish` — Toggles or sets `isPublished` (returns `400` if `consentGranted` is `false`).
- `PUT /api/admin/customer-stories/reorder` — Batch updates `displayOrder` via `CustomerStory.bulkWrite`.
- `DELETE /api/admin/customer-stories/:id` — Deletes the document and calls `cloudinary.uploader.destroy` on `cloudinaryPublicId`.

---

## 5. Cloudinary Integration & Media Performance

- **Upload Limits** (`uploadStoryMedia` in `backend/src/middleware/upload.js`):
  - Videos: `video/mp4`, `video/quicktime`, `video/webm`, `video/x-m4v` up to `50MB`.
  - Images & Thumbnails: `image/jpeg`, `image/jpg`, `image/png`, `image/webp` up to `10MB` (enforced in controller for image uploads).
- **Transformations**:
  - Videos: `width: 720, crop: 'limit', quality: 'auto', fetch_format: 'auto', video_codec: 'auto'`.
  - Auto-generated Video Poster: JPG frame at `start_offset: '0'`, `width: 720, crop: 'limit', quality: 'auto', fetch_format: 'auto'`.
  - Images: `width: 900, crop: 'limit', quality: 'auto', fetch_format: 'auto'`.
- **Storefront Playback**:
  - Cards render lazy-loaded poster thumbnails (`<img loading="lazy" />`) instead of mounting multiple `<video>` elements.
  - A single on-demand 9:16 `<video>` modal mounts only when a user clicks a video card, starts muted (`muted={isMuted}`), includes mute/unmute and close controls, and displays loading and error states.

---

## 6. Storefront Carousel & Accessibility (`CustomerStories.tsx`)

- **Editorial Styling**: Uses TANVO's palette (`#F9F5EE`, `#0D0B0A`, `#C9A84C`, `#780000`) with serif headings and understated sans-serif metadata.
- **Motion & Interaction**:
  - Continuous horizontal drift via `requestAnimationFrame` on `scrollLeft`.
  - Automatically pauses on desktop hover (`onMouseEnter`), keyboard focus (`onFocus`), touch/pointer interaction, active video modal, or `prefers-reduced-motion` (`useReducedMotion()`).
  - Visible **Pause / Play** button (`aria-pressed`) and **Previous / Next** buttons, plus `ArrowLeft` / `ArrowRight` keyboard navigation.
  - Mobile uses horizontal scroll-snap (`w-[72vw] sm:w-[44vw]`) so the next card peeks into view without causing page-level horizontal overflow (`overflow-x-hidden`).

---

## 7. Verification Performed

- **Backend syntax verification**: `node --check` passed with exit code `0` on `CustomerStory.js`, `customerStoryController.js`, `customerStoryRoutes.js`, `upload.js`, and `server.js`.
- **Frontend TypeScript verification**: `npx tsc --noEmit` reported zero errors in `CustomerStories.tsx`, `AdminCustomerStories.tsx`, `Admin.tsx`, `App.tsx`, and `Home.tsx`.
- **Frontend production build**: `npm run build` in `frontend/` completed with exit code `0`.

---

## 8. Deployment & Operational Notes

- Ensure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` are configured in the backend environment before uploading media.
- The storefront section intentionally returns `null` when zero published stories and zero approved reviews exist, avoiding hardcoded placeholder testimonials in production.
