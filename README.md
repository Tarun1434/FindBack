# FindBack – Smart Lost & Found Management Platform

> **Tagline:** Lost It? Report It. Found It? Return It.

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) application built for the **Frigga Cloud Labs Software Developer Intern** technical assessment.

---

## 1. Project Overview

**FindBack** replaces scattered WhatsApp messages, social media posts, and manual security-desk logs with a centralized, secure platform for reporting lost belongings, posting found items, discovering possible matches using rule-based scoring, and verifying ownership claims before returning items.

## 2. Problem Statement

Personal belongings such as college ID cards, wallets, mobile phones, earphones, watches, keys, bags, books, and electronic accessories are frequently misplaced across campuses and communities. Without a centralized platform, owners struggle to discover matching found items, and finders have no safe workflow to verify true ownership before handing items back.

## 3. Objectives

- Centralize lost and found item reporting with image uploads and structured filtering.
- Protect private ownership evidence so only authorized owners and admins can view it.
- Suggest possible lost/found matches transparently using weighted JavaScript rules (no external AI APIs).
- Warn users about potentially duplicate reports before submission.
- Provide an auditable recovery timeline and role-protected user/admin dashboards.

## 4. Features

- **Authentication & Authorization:** Registration, login, logout, JWT Bearer authentication, `bcryptjs` password hashing, protected routes, and role-based access (`user` / `admin`) with no public admin signup.
- **Lost & Found Management:** Full CRUD for lost and found reports, Multer 2.x image uploads (`JPG`, `JPEG`, `PNG`, `WebP`, max `5 MB`), search, category/location filters, sorting, and pagination.
- **Smart Rule-Based Matching (max 100 pts):** Compares opposite-type active reports using category (`30`), title keywords (`30`), location (`20`), and date proximity (`20`). Displays match reasons and disclaimers clarifying scores do **not** confirm ownership.
- **Duplicate Report Detection:** Checks same-type reports before creating a new listing, warns users with similar items, and allows continuing if the belonging is different.
- **Secure Ownership Claims:** Submit proof on found items, blocks self-claims / duplicate claims / closed items, supports atomic single-approved-claim enforcement, and hides private proof from unauthorized users.
- **Recovery Timeline:** Server-controlled chronological log (`item_reported`, `claim_submitted`, `claim_approved`, `claim_rejected`, `item_returned`, `report_closed`).
- **Personal User Dashboard:** Live MongoDB metrics, incoming claim alerts, possible matches overview, and recent activity feed.
- **Admin Dashboard:** Role-protected console for platform statistics, claim review, item status management, inappropriate report removal, and user directory (never exposes password hashes).

## 5. Technology Stack

- **Frontend:** React 18, Vite 6, JavaScript (ES6+), React Router DOM 6, Tailwind CSS 4, Axios, React Icons
- **Backend:** Node.js, Express 4 (ES Modules), JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, Multer 2.x
- **Database:** MongoDB Atlas + Mongoose 8
- **Tools:** Git, GitHub, Postman, Code0 VS Code Extension

## 6. Architecture

```text
React + Vite SPA (port 5173)
   │  Axios (/api + Bearer JWT, Vite dev proxy for /api & /uploads)
   ▼
Express.js REST API (port 5000)
   ├── Middleware: CORS, JSON body limit (1 MB), JWT protect/optionalProtect,
   │               role authorize('admin'), Multer 2.x upload validation, errorHandler
   ├── Routes:     /api/auth, /api/items, /api/claims, /api/dashboard, /api/admin
   ├── Services:   matchingService.js (pure JS weighted scoring & duplicate checks)
   └── Models:     User, Item (+ timeline), Claim
   ▼
MongoDB Atlas (database: findback)
```

## 7. Folder Structure

```text
findback/
  client/
    src/
      components/
        common/       # Alert, EmptyState, LoadingState, ProtectedRoute, Spinner
        dashboard/    # PossibleMatchesSection, StatCard
        items/        # ClaimSection, FilterPanel, ImageUpload, ItemCard, ItemForm,
                      # ItemGrid, ItemListingView, MatchCard, MatchResults,
                      # RecoveryTimeline, SearchBar
        layout/       # Layout, Navbar
      context/        # AuthContext
      hooks/          # useAuth
      pages/          # AdminDashboardPage, DashboardPage, FoundItemsPage, HomePage,
                      # ItemDetailsPage, LoginPage, LostItemsPage, MatchesPage,
                      # MyClaimsPage, MyReportsPage, NotFoundPage, ProfilePage,
                      # RegisterPage, ReportFoundPage, ReportLostPage
      services/       # api.js (Axios instance + authAPI, itemAPI, claimAPI, dashboardAPI, adminAPI)
      utils/          # itemConstants.js
      App.jsx
      index.css
      main.jsx
    package.json
    vite.config.js
  server/
    config/           # db.js
    controllers/      # adminController, authController, claimController,
                      # dashboardController, itemController
    middleware/       # authMiddleware, errorMiddleware, uploadMiddleware, validateMiddleware
    models/           # Claim.js, Item.js, User.js
    routes/           # adminRoutes, authRoutes, claimRoutes, dashboardRoutes, itemRoutes
    services/         # matchingService.js
    uploads/          # Local dev image uploads (.gitkeep tracked; files gitignored)
    utils/            # generateToken.js
    validators/       # authValidator, claimValidator, itemValidator
    server.js
    package.json
  .env.example
  .gitignore
  README.md
```

## 8. Database Models

- **User:** `name`, `email` (unique, lowercase), `password` (`select: false`, bcrypt-hashed), `role` (`user` | `admin`, default `user`), `timestamps`.
- **Item:** `title`, `description`, `category` (8 enums), `type` (`lost` | `found`), `location`, `date`, `image`, `identifyingDetails` (`select: false`), `status` (`open` | `matched` | `claimed` | `returned` | `closed`), `userId` (ref `User`), `timeline` (server-managed array), `timestamps`. Indexed on `{ type, category, status, createdAt }`, `{ userId, createdAt }`, `{ location }`, and text index on `{ title, description, location }`.
- **Claim:** `itemId` (ref `Item`), `claimantId` (ref `User`), `proofDescription`, `supportingInfo`, `status` (`pending` | `approved` | `rejected`), `reviewNote`, `reviewedBy` (ref `User`), `reviewedAt`, `timestamps`. Enforces unique `{ itemId, claimantId }` (no duplicate claim by same user) and partial unique `{ itemId }` where `status: 'approved'` (at most one approved claim per item).

## 9. API Endpoints

### Health
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | API status and MongoDB connection state |

### Authentication
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new `user` account (returns JWT) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Private | Get currently authenticated user profile |

### Items & Matching
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/items` | Public | List items (`type`, `category`, `location`, `search`, `status`, `sort`, `page`, `limit`) |
| `POST` | `/api/items` | Private | Create lost/found report (`multipart/form-data`, optional `image`) |
| `GET` | `/api/items/my-reports` | Private | Current user's reports (includes own `identifyingDetails`) |
| `POST` | `/api/items/check-duplicates` | Private | Check for similar same-type reports before submitting |
| `GET` | `/api/items/matches/:itemId` | Owner / Admin | Weighted rule-based opposite-type match suggestions |
| `GET` | `/api/items/:id` | Public (optional JWT) | Item details + timeline (`identifyingDetails` only for owner/admin) |
| `PUT` | `/api/items/:id` | Owner / Admin | Update report or replace/remove image |
| `DELETE` | `/api/items/:id` | Owner / Admin | Delete report, associated claims, and disk image |

### Claims
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/claims` | Private | Submit claim for a `found` item |
| `GET` | `/api/claims/my-claims` | Private | Current user's submitted claims |
| `GET` | `/api/claims/item/:itemId` | Owner / Admin | View claims and private proof for an item |
| `PATCH` | `/api/claims/:id/status` | Owner / Admin | Atomically approve or reject a pending claim |

### Dashboards & Admin
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/dashboard/user` | Private | Personal stats, possible matches, and activity feed |
| `GET` | `/api/dashboard/admin` | Admin | Platform-wide statistics and recent items/claims |
| `GET` | `/api/admin/users` | Admin | Registered user directory (no passwords) |
| `GET` | `/api/admin/items` | Admin | All reported items with filter/search |
| `GET` | `/api/admin/claims` | Admin | All claims with status filter |
| `PATCH` | `/api/admin/items/:id/status` | Admin | Update item status and log timeline event |
| `DELETE` | `/api/admin/items/:id` | Admin | Delete inappropriate report and claims |

## 10. Installation & Setup

### Prerequisites
- Node.js 18+ (tested on Node `v24.16.0`)
- npm
- MongoDB Atlas cluster (or local MongoDB server)

### Steps
```bash
git clone <your-public-repo-url>
cd findback

# Install backend dependencies
cd server && npm install

# Install frontend dependencies
cd ../client && npm install
```

## 11. Environment Configuration

Copy `.env.example` values into `server/.env` (**never commit `.env` files**):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<db_username>:<db_password>@<cluster-url>/findback?retryWrites=true&w=majority
JWT_SECRET=<your-long-random-secret>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

*(Optional)* For a separately hosted frontend, set `VITE_API_URL=https://your-backend-domain/api` in `client/.env`. `CLIENT_URL` supports comma-separated origins for CORS.

> **Creating an Admin Account:** Public registration always assigns `role: "user"`. To grant admin access to your own account, register normally and then update `role` from `"user"` to `"admin"` in your MongoDB Atlas `users` collection.

## 12. Running the Application

Start the backend (`http://localhost:5000`):
```bash
cd server && npm run dev
```

Start the frontend (`http://localhost:5173`):
```bash
cd client && npm run dev
```

Build the frontend for production:
```bash
cd client && npm run build
```

Verify backend & MongoDB status: open `http://localhost:5000/api/health`.

## 13. Testing Instructions & Results

Verified end-to-end against live **MongoDB Atlas (`findback`)** and real headless Chrome (**Playwright**):

### Backend & API Verification
| Test Area | Key Checks Verified | Result |
|---|---|---|
| **Health & Database** | `GET /api/health` returns `database: "connected"`, `x-powered-by` hidden | Passed |
| **Authentication** | Valid register (`201`), role-escalation blocked (`role: "user"`), duplicate email (`409`), bad password (`401`), missing/invalid/expired JWT (`401`), authenticated `/api/auth/me` (`200`), bcrypt hash stored in Atlas | Passed |
| **Item CRUD & Uploads** | Lost/found creation (`201`), Multer 2.x PNG upload served (`200`, `X-Content-Type-Options: nosniff`), `.txt` rejected (`400`), search/filter/sort/pagination, owner update (`200`), unauthorized `PUT`/`DELETE` (`403`), owner delete removes disk image | Passed |
| **Privacy Controls** | `identifyingDetails` and reporter `email` excluded from public listings and non-owner detail views; `identifyingDetails` visible only to owner/admin | Passed |
| **Matching & Duplicates** | Unit & live API tests: high match (`95–99`), same category/diff title (`32`), same location/nearby date (`37`), unrelated excluded (`0`), `check-duplicates` warning (`100%`), cross-owner match request blocked (`403`), invalid ID (`400`) | Passed |
| **Claims & Timeline** | Self-claim blocked (`403`), lost-item claim blocked (`400`), valid claim (`201`), duplicate claim (`409`), report type change locked after claims (`400`), atomic approve auto-rejects sibling pending claims & blocks re-approval (`409`), timeline logs `item_reported -> claim_submitted -> claim_approved -> item_returned` | Passed |
| **Dashboards & Admin** | User dashboard real counts & activity feed (`200`), non-admin blocked from all admin APIs (`403`), admin overview/items/users/claims (`200`, zero password leaks), exact test data cleanup | Passed |

### Responsive UI Verification (Headless Chrome via Playwright)
- Tested all **13 pages** (17 views including Lost/Found Item Details and all 4 Admin tabs) at **Desktop (`1280×800`)**, **Tablet (`768×1024`)**, and **Mobile (`375×812`)** = **51 viewport checks**.
- **Issues found & fixed during QA:**
  1. Fixed `+22px` mobile horizontal overflow on User Dashboard (`DashboardPage.jsx`) by adding `min-w-0` and mobile stacking on grid cards.
  2. Fixed `/favicon.ico` `404` console error by adding an inline FindBack SVG favicon (`client/index.html`).
- **Post-fix result:** `0px` horizontal overflow across all views, `headerOverflow: false`, `footerOverlap: false`, `brokenImages: 0`, `0` console errors, `0` page errors, `0` failed requests.
- **Interactive & UI checks:** Hero search bar, category filter/reset, real user/admin UI login, mobile hamburger drawer, and non-admin `/admin` redirect all verified.
- **Production build:** `npm run build` passed (`134` modules, `2.48s`).

Manual API testing can also be performed using **Postman** with the Bearer token returned by `POST /api/auth/login`.

## 14. Screenshots

Genuine browser screenshots captured from the running FindBack application:

### Home Page – Desktop (`1280×800`)
![FindBack Home Page Desktop](./client/public/screenshots/home-desktop.png)

### Home Page – Mobile (`375×812`)
![FindBack Home Page Mobile](./client/public/screenshots/home-mobile.png)

### Lost Items Listing – Desktop (`1280×800`)
![FindBack Lost Items Desktop](./client/public/screenshots/lost-items-desktop.png)

### Item Details, Claim Status & Recovery Timeline – Desktop (`1280×800`)
![FindBack Item Details Desktop](./client/public/screenshots/item-details-desktop.png)

### User Dashboard – Desktop (`1280×800`)
![FindBack User Dashboard Desktop](./client/public/screenshots/user-dashboard-desktop.png)

### Admin Dashboard – Desktop (`1280×800`)
![FindBack Admin Dashboard Desktop](./client/public/screenshots/admin-dashboard-desktop.png)

### Report Lost Item Form – Mobile (`375×812`)
![FindBack Report Lost Item Form Mobile](./client/public/screenshots/report-form-mobile.png)

## 15. Known Limitations

- **Local Image Uploads:** Files are saved in `server/uploads/` for local development. Ephemeral cloud hosts reset local disk on redeploy — configure Cloudinary or AWS S3 before production hosting.
- **Keyword Matching:** Rule-based matching compares keywords/category/location/date rather than semantic synonyms (e.g., `"earbuds"` vs `"earphones"`).
- **Multi-step Claim Approval:** Uses atomic `findOneAndUpdate` and a partial unique index rather than multi-document MongoDB transactions.
- **Duplicate Check Window:** Scans the 100 most recent active same-type reports for fast responses.
- **No Real-time Notifications:** Users refresh/visit Dashboard or My Claims to view updates.
- **Audit Notices:** Existing transitive `npm` audit warnings remain (Multer was upgraded to `^2.5.0`); breaking `--force` upgrades were intentionally skipped.

## 16. AI Development Experience – Code0

> **Note:** The five activities below document genuine read-only reviews conducted using the **CodeZero (Code0) VS Code extension**. Independent verification of each finding is tracked as pending, and no application source files were modified by Code0 during these reviews.

### Activity 1: Matching Algorithm Review (`server/services/matchingService.js`)
1. **Development task:** Reviewed the rule-based matching algorithm in `server/services/matchingService.js`.
2. **What Code0 assisted with:**
   - Explained category, title keyword, location, and date scoring.
   - Explained Dice similarity calculation and score classification thresholds.
   - Identified potential edge cases involving substring location matching, Unicode text, null inputs, and date boundaries.
   - Suggested improvements without modifying any source code.
3. **What I independently checked:** _Pending — to be personally verified against `server/services/matchingService.js`._
4. **Changes I made:** None (Code0 reviewed the file read-only and did not modify source code; any changes pending personal review).
5. **Final outcome:** _Pending personal verification._

### Activity 2: React Form Validation Review (`client/src/components/items/ItemForm.jsx`)
1. **Development task:** Reviewed React form validation, duplicate report detection, and image upload handling across `client/src/components/items/ItemForm.jsx`, `client/src/components/items/ImageUpload.jsx`, and `server/middleware/uploadMiddleware.js`.
2. **What Code0 assisted with:**
   - Explained required fields and form validation logic.
   - Reviewed duplicate report detection flow.
   - Explained image upload restrictions and server-side validation.
   - Reviewed API error handling.
   - Identified potential future-date validation, stale duplicate-check results, and missing client-side maximum-length checks.
   - Suggested improvements without modifying any source files.
3. **What I independently checked:** _Pending — to be personally verified against the reviewed files._
4. **Changes I made:** None (Code0 reviewed the files read-only and no suggested improvements were implemented).
5. **Final outcome:** Code0 completed a review and provided improvement suggestions. No source files were modified.

### Activity 3: Authentication and Security Review (`server/middleware/authMiddleware.js`, `server/controllers/claimController.js`)
1. **Development task:** Security review of JWT authentication, ownership verification, admin authorization, duplicate claim prevention, sensitive information protection, and claim approval workflows across `server/middleware/authMiddleware.js`, `server/controllers/claimController.js`, and related claim routes and models.
2. **What Code0 assisted with:**
   - Used Code0 Security Reviewer to inspect authentication, authorization, privacy, and claim workflow controls.
   - **Findings identified:**
     1. Admin users may review their own claims.
     2. Claim approval and related item/timeline updates are separate database operations, creating potential partial-update inconsistencies.
     3. Items with `claimed` status may accept new claims if no approved claim record exists.
     4. The unique claimant-item index prevents rejected claimants from submitting replacement claims.
   - **Working controls identified:** JWT signature and expiry validation; current user and role loaded from MongoDB; ownership-based claim access; admin authorization on protected admin routes; database-level duplicate and competing approval protections; sensitive information restrictions.
3. **What I independently checked:** _Pending._
4. **Changes I made:** None. This was a review-only activity (identified issues have not been modified/fixed yet).
5. **Final outcome:** Identified four confirmed code-level findings and additional security-hardening recommendations without modifying source files.

### Activity 4: Testing and Error Handling Review
1. **Development task:** Reviewed backend routes, controllers, validators, middleware, and frontend components related to API error handling, validation, and test coverage (AI Provider: GitHub Copilot through Code0).
2. **What Code0 assisted with:**
   - Used Code0 to inspect API error handling, HTTP status codes, request validation, MongoDB errors, frontend failure states, authentication errors, and test coverage.
   - **Key findings:**
     1. Framework request errors may return incorrect HTTP status codes and raw error messages.
     2. Date validation may behave inconsistently across timezones.
     3. Empty item updates are accepted.
     4. Invalid list filters are silently ignored.
     5. Multi-step database workflows may partially succeed.
     6. Some frontend API failures are hidden or misleading.
     7. Overlapping list requests can display stale results.
     8. Failed claim loading can incorrectly display an empty state.
     9. Temporary authentication failures can redirect valid users to login.
   - **Testing observations:**
     - No conventional test/spec files were identified in the project search.
     - No test script was found in the inspected server and client `package.json` files.
     - No tests were executed during this review.
3. **What I independently checked:** _Pending._
4. **Changes I made:** None. Review-only activity (no findings have been fixed).
5. **Final outcome:** Identified nine code-quality and error-handling findings and documented opportunities to improve validation, reliability, and test coverage.

### Activity 5: Final Code Quality and Architecture Review
1. **Development task:** Reviewed the overall MERN application architecture, backend controllers and services, React components, MongoDB models and indexes, environment configuration, database workflows, and project testability (AI Provider: GitHub Copilot through Code0).
2. **What Code0 assisted with:**
   - Used Code0 to inspect architecture, maintainability, performance, database query patterns, deployment readiness, environment configuration, and testing reproducibility.
   - **Key findings:**
     1. Matching calculations load and score the full active-item candidate collection.
     2. Admin list endpoints return entire collections without server-side pagination.
     3. Some database indexes may not efficiently support existing search and sort patterns.
     4. Multi-document database workflows can leave partially updated state.
     5. Local filesystem image storage is unsuitable for ephemeral or multi-instance production deployments.
     6. Health checks do not distinguish application liveness from database readiness.
     7. Express application construction and server startup are coupled.
     8. Profile matching generates multiple separate API requests.
     9. Production environment configuration needs stronger startup validation.
     10. React data-fetching and error-handling patterns are repeated across components.
     11. Test scripts and reproducible test artifacts are missing from the inspected checkout.
   - **Strengths identified:** Clear separation of routes, controllers, models, middleware, and services; reusable matching logic; bounded pagination on public item listings; escaped user search input; useful compound and unique database indexes.
3. **What I independently checked:** _Pending._
4. **Changes I made:** None. Review-only activity (no recommendations have been implemented).
5. **Testing:** No tests were run during this review.
6. **Final outcome:** Identified 11 architecture, performance, maintainability, deployment, and testability improvement opportunities.

## 17. Future Enhancements

- Cloud image storage integration (Cloudinary / AWS S3).
- Email or in-app notifications on potential matches and claim status changes.
- Synonym-aware / fuzzy matching using Levenshtein distance or MongoDB Atlas Search.
- Multi-document MongoDB transactions for claim approvals.
- Interactive map view for lost and found campus locations.
- Automated CI test suite using Jest/Supertest.
