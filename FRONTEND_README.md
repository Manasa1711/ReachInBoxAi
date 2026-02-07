# ReachInbox Frontend Documentation

## Overview
Production-grade email scheduler frontend built with Next.js, TypeScript, and Tailwind CSS. Provides a complete dashboard for managing scheduled and sent emails with real Google OAuth authentication.

## Tech Stack
- **Next.js 14** (App Router)
- **TypeScript** (strict typing)
- **Tailwind CSS** (styling)
- **NextAuth.js** (Google OAuth)
- **React Hook Form** (form handling)
- **Lucide React** (icons)

## Features

### 🔐 Authentication
- Real Google OAuth login via NextAuth.js
- Session-based authentication
- User profile display (name, email, avatar)
- Secure logout functionality

### 📧 Email Management
- **Single Email Scheduling**: Send individual emails with specific scheduling
- **Bulk Email Scheduling**: Upload CSV files to send multiple emails
- **CSV Parsing**: Automatic email validation and counting
- **Email Status Tracking**: View scheduled and sent emails

### 🎨 User Interface
- Clean, modern dashboard layout
- Responsive design (mobile & desktop)
- Loading states and error handling
- Empty states with helpful CTAs
- Success confirmations

## Project Structure

```
frontend/
├── app/
│   ├── (auth)/
│   │   ├── login/          # Google OAuth login page
│   │   └── layout.tsx      # Auth layout
│   ├── api/
│   │   └── auth/[...nextauth]/route.ts  # NextAuth configuration
│   ├── dashboard/
│   │   ├── scheduled/      # Scheduled emails page
│   │   ├── sent/           # Sent emails page
│   │   ├── compose/        # Compose email page
│   │   ├── layout.tsx      # Dashboard layout with header
│   │   └── page.tsx        # Dashboard home (redirects to scheduled)
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Home page (redirects to login)
│   ├── providers.tsx       # Session provider
│   └── globals.css         # Global styles
├── components/
│   ├── ui/
│   │   └── button.tsx      # Reusable button component
│   └── forms/
│       └── compose-form.tsx  # Email composition form
├── services/
│   └── api.ts              # API client with error handling
├── types/
│   └── email.ts            # TypeScript type definitions
├── lib/
│   └── utils.ts            # Utility functions (cn)
└── next.config.js          # Next.js configuration
```

## API Integration

### Endpoints Used
- `POST /api/emails/schedule` - Schedule single email
- `POST /api/emails/bulk-schedule` - Schedule bulk emails
- `POST /api/emails/parse-csv` - Parse CSV file
- `GET /api/emails/scheduled` - Get scheduled emails
- `GET /api/emails/sent` - Get sent emails

### Error Handling
- Per-component error states
- User-friendly error messages
- Retry functionality for failed requests
- Loading states for better UX

## Setup Instructions

### 1. Environment Variables
Create `.env.local` in the root directory:

```bash
# Frontend Environment Variables
NEXT_PUBLIC_API_URL=http://localhost:3001

# NextAuth.js Configuration
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3000
```

### 2. Google OAuth Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
6. Copy Client ID and Client Secret to `.env.local`

### 3. Install Dependencies
```bash
npm install
```

### 4. Run Development Server
```bash
npm run dev:frontend
```

### 5. Access Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Documentation: http://localhost:3001/docs

## Usage

### Authentication Flow
1. Visit `http://localhost:3000`
2. Click "Continue with Google"
3. Complete Google OAuth flow
4. Redirect to dashboard

### Compose Email
1. Click "Compose New Email" button
2. Choose "Single Email" or "Bulk Email"
3. Fill in required fields
4. For bulk: Upload CSV file with email addresses
5. Set schedule date/time
6. Submit to schedule emails

### View Emails
- **Scheduled Emails**: View upcoming emails with status
- **Sent Emails**: View sent/failed emails with timestamps

## CSV Upload Format
For bulk email scheduling, upload a CSV file with:
- One email address per line
- No headers required
- Invalid emails are automatically filtered

Example:
```
user1@example.com
user2@example.com
user3@example.com
```

## Development Notes

### TypeScript Configuration
- Strict type checking enabled
- Path aliases configured (`@/*`)
- Next.js App Router support

### Styling
- Tailwind CSS with custom color scheme
- Responsive breakpoints
- Component-based styling approach

### State Management
- React hooks for local state
- NextAuth.js for authentication state
- No global state management library (intentional)

## Production Deployment

### Build Commands
```bash
# Build frontend
npm run build:frontend

# Start production server
npm run start:frontend
```

### Environment Variables for Production
- Set all variables from `.env.local.example`
- Update `NEXTAUTH_URL` to production domain
- Update `NEXT_PUBLIC_API_URL` to production API URL

## Troubleshooting

### Common Issues

1. **Google OAuth Error**
   - Check redirect URI in Google Console
   - Verify Client ID and Secret
   - Ensure NEXTAUTH_SECRET is set

2. **API Connection Error**
   - Verify backend is running on port 3001
   - Check CORS configuration
   - Ensure API URL is correct

3. **CSV Upload Error**
   - Verify file format is CSV
   - Check file size (max 10MB)
   - Ensure valid email format

### Debug Mode
Add `NEXTAUTH_DEBUG=true` to `.env.local` for detailed auth logs.

## Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing
1. Follow existing code patterns
2. Use TypeScript for all new code
3. Add proper error handling
4. Test responsive design
5. Update documentation as needed
