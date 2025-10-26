# OMX Platform - Off-Market Property Exchange

## Project Overview
This is a Next.js 15 application for a professional off-market property exchange platform. The project was migrated from Vercel to Replit on October 26, 2025.

## Current State
- **Framework**: Next.js 15.5.4 with Turbopack
- **Package Manager**: npm
- **Port**: 5000 (configured for Replit compatibility)
- **Development Server**: Running on 0.0.0.0:5000 to allow iframe access

## Recent Changes

### October 26, 2025 - Base Components & Landing Page Complete
- **Theme Configuration:**
  - Configured custom color palette (Primary: #2563EB, background, text, borders for light/dark modes)
  - Set up Inter font as the primary typeface (400, 500, 600, 700, 900 weights)
  - Added Material Symbols Outlined icons via client-side loader to avoid SSR hydration issues
  - Configured Tailwind CSS 4.x theme with custom design tokens in globals.css

- **Project Structure:**
  - Created organized folder structure: `src/components/layout`, `src/types`, `src/data`
  - Added TypeScript interfaces for Property, Agent, User, and FilterOptions
  - Created mock data for properties to simulate API responses
  - Created MaterialSymbols.tsx client component for dynamic icon loading

- **Reusable Components:**
  - **Header/Navbar** (`src/components/layout/Header.tsx`): Sticky navigation with logo, nav links (Properties, About, Pricing), search bar, and auth buttons (Log In, Sign Up)
  - **Footer** (`src/components/layout/Footer.tsx`): Brand info + 3 columns of links (Company, Resources, Legal)
  - **Badge** (`src/components/ui/badge.tsx`): Versatile badge component with 6 variants (default, secondary, destructive, outline, success, warning)
  - **Input** (`src/components/ui/input.tsx`): Reusable input component with optional icon support
  - **Button** (`src/components/ui/button.tsx`): Pre-existing shadcn/ui button component
  - **Card** (`src/components/ui/card.tsx`): Pre-existing shadcn/ui card component

- **Landing Page Implementation:**
  - Hero section with background image overlay and CTA buttons
  - Featured properties grid (3 columns on desktop, responsive)
  - Business advantages section with Material Symbols icons (star, hub, monitoring)
  - Uses custom design tokens and follows design reference from `docs/stitch_home_landing_page`

### October 26, 2025 - Vercel to Replit Migration
- Configured Next.js dev and start scripts to bind to port 5000 and host 0.0.0.0 for Replit compatibility
- Updated next.config.ts with proper build settings
- Installed missing dependencies: @radix-ui/react-slot, class-variance-authority, clsx, tailwind-merge
- Created missing components:
  - `src/lib/utils.ts` - Utility functions for className merging
  - `src/components/ui/card.tsx` - Card UI component
  - `src/components/Header.tsx` - Application header with navigation
  - `src/components/Footer.tsx` - Application footer
- Set up workflow for development server
- Configured deployment settings for autoscale deployment

## Project Structure
```
├── src/
│   ├── app/
│   │   ├── page.tsx          # Home/landing page
│   │   ├── layout.tsx         # Root layout with Inter font & Material Icons
│   │   └── globals.css        # Global styles with custom theme
│   ├── components/
│   │   ├── layout/            # Layout components (navbar, footer, sidebar)
│   │   ├── ui/
│   │   │   ├── button.tsx     # Button component
│   │   │   └── card.tsx       # Card component
│   │   ├── Header.tsx         # Application header
│   │   └── Footer.tsx         # Application footer
│   ├── lib/
│   │   └── utils.ts           # Utility functions
│   ├── types/
│   │   └── index.ts           # TypeScript interfaces (Property, Agent, etc.)
│   └── data/
│       └── mock-properties.ts # Mock data for development
├── docs/                      # Extensive project documentation
│   └── stitch_home_landing_page/ # HTML design references
├── public/                    # Static assets
├── package.json
├── next.config.ts
├── tsconfig.json
└── replit.md                  # This file
```

## Dependencies
- React 19.1.0
- Next.js 15.5.4
- TypeScript
- Tailwind CSS 4.x
- Radix UI components
- shadcn/ui components (Button, Card)

## Development
The development server is configured to run on:
- **Local**: http://localhost:5000
- **Network**: http://0.0.0.0:5000

Start the server with:
```bash
npm run dev
```

## Deployment
The project is configured for Replit's autoscale deployment:
- Build command: `npm run build`
- Start command: `npm run start`
- Deployment target: autoscale (stateless web application)

## Documentation
Extensive documentation is available in the `docs/` directory covering:
- Product requirements
- Technical architecture
- Database schema
- API specifications
- Security and compliance
- Deployment guides
- And more

## Design System
- **Primary Color**: #2563EB (Blue)
- **Font**: Inter (400, 500, 600, 700, 900 weights)
- **Icons**: Material Symbols Outlined
- **CSS Framework**: Tailwind CSS 4.x
- **Components**: Building custom components based on designs in `docs/stitch_home_landing_page/`

## Planned Pages
Based on design references, the following pages will be implemented:
1. **Landing Page** - Hero section with featured properties
2. **Property Listings** - Grid/map view with advanced filters
3. **Property Details** - Full property information with gallery and map
4. **Agent Profile** - Public agent profile with featured listings
5. **Advanced Search** - Comprehensive search with multiple filters
6. **Admin Dashboard** - Metrics, charts, and management tools

## Notes
- The application is currently in active development for OffMarketXchange.com
- Components use Tailwind CSS 4.x for styling with a custom design system
- The project is designed for a larger system with multiple microservices (see `docs/` folder)
- Current implementation is frontend-only; backend API is being developed separately
- Mock data is used for development until API integration
