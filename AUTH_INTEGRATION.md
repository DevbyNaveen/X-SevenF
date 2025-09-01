# Supabase Authentication Integration

This document describes the Supabase authentication integration between the landing page (Next.js) and dashboard (React) applications.

## Architecture

Both applications use Supabase authentication with shared session management:

1. **Landing Page** (Next.js)
   - Uses `@supabase/ssr` for secure session handling
   - Implements React Context for global auth state
   - Custom auth hook (`useAuth`) for easy access to user state

2. **Dashboard** (React)
   - Uses `@supabase/supabase-js` directly
   - Session management handled in auth components
   - Redirects based on auth state

## Shared Configuration

Both applications use the same Supabase project and configuration:

- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` - Supabase public API key

## Testing Authentication Flow

### 1. Environment Setup

Create a `.env.local` file in the landing page root (`x-sevenai-landing/.env.local`) with:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_key
```

The dashboard uses the same environment variables from the root `.env` file.

### 2. Test Pages

Both applications include test pages to verify authentication:

**Landing Page:**
- URL: `/test-auth`
- Features: User info display, sign out, navigation

**Dashboard:**
- URL: `/test-auth`
- Features: User info display, sign out, navigation

### 3. Testing Steps

1. Start both applications:
   - Landing page: `cd x-sevenai-landing && npm run dev`
   - Dashboard: `npm run dev`

2. Navigate to the landing page test auth page:
   - http://localhost:3001/test-auth

3. Click "Go to Login" and create an account or sign in

4. After successful authentication, you should see user information

5. Click "Go to Dashboard" to navigate to the dashboard

6. In the dashboard, navigate to the test auth page:
   - http://localhost:3000/test-auth

7. You should see the same user information without needing to log in again

8. Test sign out from either application and verify the session is cleared in both

## Key Implementation Details

### Session Persistence

Both applications use localStorage for session persistence with automatic token refresh.

### Cross-Application Session Sharing

Since both applications use the same Supabase project and configuration, sessions are automatically shared between them when using the same browser.

### Security Considerations

- Supabase keys are stored as environment variables
- Session tokens are automatically refreshed
- Auth state is properly cleaned up on sign out

## Troubleshooting

### Session Not Syncing

1. Verify both applications use the same Supabase project URL and publishable key
2. Check that cookies are enabled in the browser
3. Ensure both applications are accessed from the same domain (localhost)

### Authentication Errors

1. Check Supabase project settings and API keys
2. Verify network connectivity to Supabase
3. Check browser console for detailed error messages
