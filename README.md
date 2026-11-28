# AgriRent – Agriculture Equipment Rental

Next.js 14 (.jsx) + Tailwind CSS · Django + DRF + JWT · **SQLite** · Razorpay · Browser geolocation
Design: glassmorphism UI, photos from **Unsplash**, icons from **Font Awesome 6**.

## Quick start (no database server needed)

**1. Backend** (creates `backend/db.sqlite3` with tables + sample data)
```
# Windows: double-click setup_database.bat      Linux/Mac: ./setup_database.sh
cd backend
python manage.py runserver          # API on http://localhost:8000
```
Manual way: `cd backend && python -m venv venv && venv\Scripts\activate && pip install -r requirements.txt && python setup_db.py`
Rebuild from scratch any time: `python setup_db.py --reset`

**2. Frontend**
```
cd frontend
npm install
npm run dev                         # http://localhost:3000
```
Needs internet in the browser for Unsplash photos, Font Awesome and Google Fonts (all loaded from CDNs).

**Windows shortcut:** double-click `setup_database.bat` once (wait for "Successfully installed", do not close it early), then `run_backend.bat` and `run_frontend.bat`.
If you see `No module named 'rest_framework'`, the `pip install -r requirements.txt` step did not finish – run it again and let it complete.

## Logins
| Role | Login | Password |
|---|---|---|
| Admin | `admin` | `Admin@123` |
| Farmer | `ramesh.patil@example.com` (or any sample farmer) | `Farmer@123` |

The Sign-in page has one-click "Use farmer / Use admin" buttons.

## What changed in this version
- **MySQL → SQLite**: `settings.py` uses `django.db.backends.sqlite3` (file `backend/db.sqlite3`, override with `DB_PATH`). PyMySQL/cryptography removed, `setup_db.py` and the setup scripts now just migrate + seed. The old MySQL `.sql` dump was removed (SQLite is built by the migrations).
- **Glassmorphism redesign** of every page, plus new pages: notifications, profile, about (FAQ), contact, 404.
- **Admin dashboard** with 6 tabs: overview charts, bookings, equipment CRUD (with image URL), farmers, maintenance, 8 reports with search + CSV export.
- **Catalog**: category pills, date/price/condition filters, sorting, grid/list view, near-me.
- **Detail page**: live availability check, live price breakdown, rating distribution, similar machines, Google Maps link.
- **My bookings**: status tabs, progress timeline, pay, cancel, review modal, print.
- **API additions**: `public/stats`, `public/reviews`, `notifications`, `profile`, `bookings/<id>/cancel`, `admin/overview`, `admin/farmers`, `admin/maintenance`, sort/limit/min_price/condition filters, CSV download (`?download=csv`).
- 18 sample machines with Unsplash images, 6 reviews.

## Payments
While `RAZORPAY_KEY_ID` is still the placeholder, the API runs in **demo mode**: "Pay now" opens a demo confirmation and marks the booking confirmed (no money moves). Set real `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` env vars to use real Razorpay checkout with signature verification.

## Images (Admin -> Assets)
Log in as admin -> **Admin -> Assets**:
- **Website images**: upload (or paste a link for) the login/register photo, home page photo, page background, bottom banner, About photo and each category picture. Changes apply instantly; **Reset** returns to the default Unsplash photo.
- **Media library**: upload many images at once, copy their links, delete them.
- **Machine photos**: Admin -> Equipment -> Edit -> **Upload from computer** (or paste a link).
Uploads (JPG/PNG/WEBP/GIF, max 5 MB) are saved in `backend/media/uploads/`; the choices for site images in `backend/media/site_images.json`. Back up the `backend/media` folder with the database. No database migration is needed.
Defaults live in `frontend/lib/images.js` (and `IMG` in `backend/seed.py` for sample machines). A photo that fails to load falls back to a gradient + icon.

## Flow
Register → search → booking request (overlap check) → admin approves → payment → CONFIRMED → admin Start / Complete (late penalty auto-calculated) → farmer review.
