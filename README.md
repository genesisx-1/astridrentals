# Astrid Rentals

A modern book rental marketplace built with Next.js, Supabase, and Stripe. Inspired by Turo's clean design, Astrid Rentals makes it easy to rent and lend books in your community.

## Features

- **Book Marketplace**: Browse and search available books
- **Secure Payments**: Stripe integration for safe transactions
- **User Authentication**: Supabase Auth for secure login/signup
- **Owner Dashboard**: Manage your listed books and track rentals
- **Renter Dashboard**: View your current and past rentals
- **Real-time Updates**: Live updates using Supabase
- **Responsive Design**: Mobile-friendly Turo-inspired UI
- **Review System**: Rate and review books and users
- **Messaging**: Direct communication between renters and owners

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Payments**: Stripe
- **Deployment**: Vercel-ready

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- Stripe account

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd astridrentals
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the schema from `supabase/schema.sql`
3. Get your API keys from Settings > API

### 3. Set Up Stripe

1. Create an account at [stripe.com](https://stripe.com)
2. Get your API keys from Developers > API keys
3. Set up webhooks:
   - Go to Developers > Webhooks
   - Add endpoint: `https://your-domain.com/api/stripe/webhook`
   - Select events: `checkout.session.completed`, `payment_intent.succeeded`
   - Get webhook secret

### 4. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your keys:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Stripe Configuration
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see your app.

## Database Schema

The application uses the following main tables:

- **profiles**: User profiles (extends Supabase auth.users)
- **books**: Book listings with pricing and details
- **rentals**: Rental transactions between renters and owners
- **reviews**: User and book reviews
- **messages**: Direct messaging between users

See `supabase/schema.sql` for the complete schema with Row Level Security policies.

## Project Structure

```
astridrentals/
├── app/
│   ├── api/
│   │   └── stripe/          # Stripe API routes
│   ├── auth/                # Authentication pages
│   ├── books/               # Book pages (list, details)
│   ├── dashboard/           # User dashboard
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Home page
├── components/              # React components
├── lib/
│   ├── supabase/           # Supabase client utilities
│   ├── stripe.ts           # Stripe utilities
│   └── types.ts            # TypeScript types
├── supabase/
│   └── schema.sql          # Database schema
└── public/                 # Static assets
```

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables in project settings
4. Deploy!

### Configure Stripe Webhook

After deployment, update your Stripe webhook URL to:
```
https://your-vercel-domain.com/api/stripe/webhook
```

### Enable Supabase Production

1. Go to Supabase project settings
2. Disable "Email Confirmations" for development (or configure email provider)
3. Set up custom SMTP for production emails

## Testing Payments

Use Stripe test cards:
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`

Any future date for expiry, any 3 digits for CVC.

## Features Roadmap

- [ ] Image upload for book covers
- [ ] Advanced search and filters
- [ ] Location-based search
- [ ] In-app messaging
- [ ] Email notifications
- [ ] Mobile app (React Native)
- [ ] Book condition verification
- [ ] Automatic late fees
- [ ] Payout management for owners

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-side only) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `STRIPE_SECRET_KEY` | Stripe secret key (server-side only) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `NEXT_PUBLIC_APP_URL` | Your app URL |

## Support

For issues and questions:
- Check existing issues
- Create a new issue with detailed description
- Include error messages and steps to reproduce

## License

MIT License - feel free to use this project for learning or commercial purposes.

## Acknowledgments

- Design inspired by [Turo](https://turo.com)
- Built with [Next.js](https://nextjs.org)
- Database by [Supabase](https://supabase.com)
- Payments by [Stripe](https://stripe.com)
