# TANVO — Customer Stories & Community Showcase (“Worn, Loved & Shared”)

**Feature Report, Admin User Guide & Storefront Experience**

---

## 1. Overview

The **Customer Stories & Community Showcase** feature integrates real customer moments—WhatsApp video testimonials, Instagram reels/photographs, admin-curated vertical videos, and verified website product reviews—into an editorial homepage gallery titled **“Worn, Loved & Shared”**.

The system is built end-to-end across:
- **Database (`MongoDB / Mongoose`)**: `CustomerStory` model with built-in consent enforcement.
- **Media Delivery (`Cloudinary`)**: Automated video/image optimization and poster thumbnail generation.
- **Backend API (`Express`)**: Public storefront endpoint (hiding unpublished stories and internal consent data) and admin-protected CRUD, upload, publish, and reorder endpoints.
- **Admin Dashboard (`React`)**: Dedicated **Admin Dashboard → Customer Stories** management workspace.
- **Storefront (`React`)**: Responsive horizontal editorial carousel on the homepage.

---

## 2. How the Admin Can Use It

### Accessing the Workspace
1. Sign in to the **Admin Dashboard** (`/admin`).
2. In the left sidebar, click **Customer Stories** (`/admin/customer-stories`).

### Adding a New Customer Story
1. Click **Add Customer Story** in the top-right corner.
2. **Choose Content Type & Source**:
   - **Content Type**: `Vertical Video (9:16)`, `Customer Photograph`, or `Curated Review`.
   - **Source**: `WhatsApp`, `Instagram`, `Admin Upload`, or `Website`.
3. **Upload Media**:
   - For videos: upload MP4, MOV, or WebM (up to **50 MB**; ~15-second 9:16 vertical clips recommended). Cloudinary automatically generates an optimized delivery URL and a JPG poster thumbnail. You may also upload a custom poster thumbnail if desired.
   - For photographs: upload JPEG, PNG, or WebP (up to **10 MB**).
   - A live preview appears immediately inside the form.
4. **Add Customer Details & Link Product**:
   - **Customer Display Name** (e.g., `Ananya Mishra`).
   - **Instagram Handle** (optional, entered without `@`, e.g., `ananya.drapes`).
   - **Caption / Testimonial** (up to 500 characters).
   - **Link to TANVO Product** (optional): Select any existing product from the dropdown so customers can click straight through to that saree or ensemble.
   - **Display Order**: Numeric order controlling where the story appears in the gallery (`0` appears first; featured stories are prioritized).
5. **Record Customer Consent (Required to Publish)**:
   - Check **Customer Consent Granted** only after explicit permission has been obtained from the customer.
   - Select the **Consent Method** (`WhatsApp Message`, `Instagram DM`, `Email`, `Written / Signed`, `Website Terms`, or `Other`) and **Consent Date**.
   - *Note*: The system blocks publishing—both in the UI and on the backend—unless `consentGranted` is recorded.
6. **Publish or Save as Draft**:
   - Check **Publish to Storefront** to make it live immediately, or leave it unchecked to save as a draft.
   - Optionally check **Featured Story** to prioritize it at the front of the gallery.
   - Click **Create Story**.

### Managing Existing Stories
- **Filter**: Filter the grid by **Source** (`WhatsApp`, `Instagram`, `Admin Upload`, `Website`), **Content Type** (`Video`, `Photograph`, `Review`), or **Status** (`Published`, `Unpublished / Draft`).
- **Preview Video**: Click the play button on any video card to preview playback directly in the admin dashboard.
- **Publish / Unpublish**: Click **Publish** or **Unpublish** on any card to toggle storefront visibility (requires recorded consent).
- **Reorder**: Use the **↑ / ↓** arrows at the bottom-left of any card to adjust display order; changes persist immediately.
- **Edit**: Click the edit icon to update captions, linked products, consent details, or replace the uploaded media (replacing media automatically deletes the old asset from Cloudinary).
- **Delete**: Click the trash icon to permanently delete a story and clean up its associated Cloudinary asset.

---

## 3. What the Customer Will See

On the homepage, customers see the **“Worn, Loved & Shared”** section (*“Real stories, beautiful moments, and the people who make TANVO special.”*) styled in TANVO’s warm ivory (`#F9F5EE`), deep charcoal (`#0D0B0A`), muted gold (`#C9A84C`), and burgundy (`#780000`) palette.

### Card Types Displayed
1. **Customer Video Cards (9:16 Vertical Portrait)**
   - Displays a lazy-loaded high-resolution poster thumbnail with a subtle play button overlay—videos never autoplay audio or download heavy video streams on initial page load.
   - Shows the customer’s name and/or `@instagramHandle`, short caption, and a direct link to the linked TANVO product (`/product/:id`).
   - Tapping a video opens a focused **9:16 Video Playback Modal** with a loading indicator, play/pause controls, and an explicit **Mute / Unmute** toggle.
2. **Customer Photograph Cards (9:16 Portrait)**
   - Editorial full-bleed photograph with a subtle bottom gradient, customer attribution, testimonial caption, and linked product link.
3. **Verified Website Product Review Cards**
   - Automatically integrates genuine, admin-approved `Review` records from the database (without duplicating reviews already linked to a story).
   - Displays the 5-star rating in muted gold, the customer’s review quote, customer name, product thumbnail/link, and a **Verified** badge **only** when `isVerifiedPurchase` is true in the database.

### Gallery & Carousel Behaviour
- **Continuous Editorial Drift**: The horizontal gallery moves gently and continuously on desktop and mobile, looping seamlessly when 3 or more stories are present.
- **User Control & Pause Triggers**:
  - **Visible Pause / Play button** and **Previous / Next** buttons above the gallery.
  - Automatically pauses when a user **hovers** over the gallery on desktop, **focuses** inside it via keyboard, **touches/swipes** on mobile, or opens a video modal.
  - Respects `prefers-reduced-motion` (disables automatic scrolling and hover zoom).
- **Mobile Experience**:
  - Touch-friendly horizontal scroll-snap (`72vw` card width on small phones, `44vw` on larger phones/tablets) so a portion of the next card peeks into view, inviting natural swiping without causing page-level horizontal overflow.

---

## 4. Technical Reference

### Files Created
| Layer | File | Purpose |
| :--- | :--- | :--- |
| Backend Model | `backend/src/models/CustomerStory.js` | Mongoose schema + pre-save consent guard |
| Backend Controller | `backend/src/controllers/customerStoryController.js` | Public & admin handlers, Cloudinary optimization & cleanup |
| Backend Routes | `backend/src/routes/customerStoryRoutes.js` | Public and admin-protected Express routers |
| Admin UI | `frontend/pages/admin/AdminCustomerStories.tsx` | Full CRUD, upload, consent, filter, and reorder UI |
| Storefront UI | `frontend/pages/sections/CustomerStories.tsx` | Horizontal editorial gallery & 9:16 video modal |

### Files Modified
| Layer | File | Change |
| :--- | :--- | :--- |
| Upload Middleware | `backend/src/middleware/upload.js` | Added `uploadStoryMedia` (50MB video / 10MB image) & `handleStoryUploadError` |
| Backend Server | `backend/src/server.js` | Mounted `/api/customer-stories` & `/api/admin/customer-stories`; enabled `PATCH` in CORS |
| Admin Shell | `frontend/pages/Admin.tsx` | Added **Customer Stories** sidebar navigation link |
| Router | `frontend/App.tsx` | Registered `/admin/customer-stories` route |
| Homepage | `frontend/pages/Home.tsx` | Integrated `<CustomerStories />` section |

### API Endpoints
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/customer-stories` | Public | Returns published, consented stories (excluding internal consent/Cloudinary fields) + approved website reviews |
| `GET` | `/api/admin/customer-stories` | Admin | Paginated list with `source`, `contentType`, `isPublished`, and `consentGranted` filters |
| `POST` | `/api/admin/customer-stories` | Admin | Create story with `multipart/form-data` Cloudinary upload |
| `PUT` | `/api/admin/customer-stories/:id` | Admin | Update story fields or replace media |
| `PATCH` | `/api/admin/customer-stories/:id/publish` | Admin | Publish/unpublish toggle (enforces recorded consent) |
| `PUT` | `/api/admin/customer-stories/reorder` | Admin | Batch update `displayOrder` |
| `DELETE` | `/api/admin/customer-stories/:id` | Admin | Delete story and remove associated Cloudinary asset |
