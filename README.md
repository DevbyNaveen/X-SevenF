# X-SevenAI Project

## Project Structure

This project contains two main applications:

1. **Dashboard Application** (Vite/React) - Located in the root directory
2. **New Landing Page Application** (Next.js) - Located in the `x-sevenai-landing` directory

## How to Run the Applications

### Running Applications Separately

To run the dashboard application:
```sh
npm run dev
```

To run the new landing page application:
```sh
npm run dev:landing
```

### Running Both Applications Simultaneously

To run both applications at the same time:
```sh
npm run dev:both
```

This will start both servers and you can access:
- Dashboard: http://localhost:3000
- Landing Page: http://localhost:3003

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- Supabase (Authentication)
- Next.js (Landing Page)

## How can I deploy this project?

### Dashboard Application
Simply open [Lovable](https://lovable.dev/projects/19e6bb10-7016-4a64-a4ae-874a279c9e35) and click on Share -> Publish.

### Landing Page Application
The landing page is a separate Next.js application located in the `x-sevenai-landing` directory. To deploy it:

1. Navigate to the landing page directory: `cd x-sevenai-landing`
2. Install dependencies: `npm install`
3. Build the application: `npm run build`
4. Start the production server: `npm start`

For deployment to Vercel or other platforms, follow the standard Next.js deployment process.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)
