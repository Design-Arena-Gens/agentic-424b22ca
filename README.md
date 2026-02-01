# Fire Extinguisher Tracker

A mobile-first QR code scanning application for managing and tracking fire extinguishers across multiple customer sites.

## Features

### Admin Role
- View all fire extinguishers
- Filter by customer, location, and status
- Edit extinguisher data
- View inspection history
- Export data to CSV
- Dashboard with statistics

### Field Technician Role
- Scan QR codes using mobile camera
- View extinguisher details
- Update inspection status
- Add remarks and photos
- Automatic GPS location capture
- Offline mode with auto-sync

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS
- **QR Scanning**: html5-qrcode
- **Database**: Supabase (PostgreSQL)
- **Deployment**: Vercel

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Setup Database

Use the schema in `DATABASE_SCHEMA.md` to create tables in Supabase.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Demo Credentials

**Admin:**
- Email: admin@test.com
- Password: admin

**Technician:**
- Email: tech@test.com
- Password: tech

## QR Code Format

The app expects QR codes in the format:
```
SERIAL_NUMBER|TYPE|MANUFACTURING_YEAR
```

Example: `FE001|ABC|2023`

Or just a serial number: `FE001`

## Mobile Usage Workflow

1. **Login** → Technician logs in with email/mobile
2. **Scan QR** → Point camera at fire extinguisher QR code
3. **View Details** → App loads existing record or creates new one
4. **Update Inspection** → Update status, add remarks, set next due dates
5. **Save** → Data synced to database with timestamp, user, and GPS location

## Google Sheets Integration

To enable Google Sheets sync:

1. Create a Google Cloud Project
2. Enable Google Sheets API
3. Create service account credentials
4. Share your Google Sheet with the service account email
5. Implement the API calls in `lib/googlesheets.ts`

## Deployment

### Deploy to Vercel

```bash
vercel deploy --prod
```

Or connect your GitHub repository to Vercel for automatic deployments.

## Security Features

- Role-based access control (RBAC)
- Row Level Security (RLS) in database
- Technicians cannot delete records
- All changes logged with timestamp and user
- JWT-based authentication

## Browser Compatibility

- Modern browsers (Chrome, Safari, Firefox, Edge)
- Mobile browsers (iOS Safari, Android Chrome)
- Camera access required for QR scanning

## Data Highlights

The app automatically highlights:
- Extinguishers expired or expiring within 30 days (red background)
- Inspections due within 30 days (orange indicator)
- Refills due within 30 days (yellow indicator)

## Offline Support

The app can work offline using localStorage for temporary storage. Data syncs automatically when connection is restored.

## Export Features

Admins can export data to:
- CSV format (ready for Excel)
- Filtered by customer, location, or status
- Includes all fields and GPS coordinates

## Support

For issues or questions, contact your system administrator.

## License

Proprietary - All Rights Reserved
