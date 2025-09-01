# Supabase Configuration

This project uses Supabase for authentication. To set up the environment variables, create a `.env.local` file in the root of the project with the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=https://nhmppcrjfkrmmeohxvrx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5obXBwY3JqZmtybW1lb2h4dnJ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzMzQ1OTAsImV4cCI6MjA3MTkxMDU5MH0.fei8IrE0POOwMtqhMugLKr5HnCBUPrOfVPEyZ25VZ7E
```

## Instructions

1. Create a new file named `.env.local` in the `x-sevenai-landing` directory
2. Copy the variables above into the file
3. Save the file

**Note:** This file is intentionally ignored by git for security reasons. Never commit sensitive credentials to version control.

## Verification

After setting up the environment variables, you can verify the configuration by:

1. Running the development server: `npm run dev`
2. Navigating to http://localhost:3001/test-auth
3. You should see the authentication test page without any Supabase configuration errors

If you encounter any issues, check the browser console for error messages related to Supabase initialization.
