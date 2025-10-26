# OMX Platform - Off-Market Property Exchange

## Project Overview
This is a Next.js 15 application for a professional off-market property exchange platform. The project was migrated from Vercel to Replit on October 26, 2025.

## Current State
- **Framework**: Next.js 15.5.4 with Turbopack
- **Package Manager**: npm
- **Port**: 5000 (configured for Replit compatibility)
- **Development Server**: Running on 0.0.0.0:5000 to allow iframe access

## Recent Changes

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
│   │   ├── layout.tsx         # Root layout
│   │   └── globals.css        # Global styles
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button.tsx     # Button component
│   │   │   └── card.tsx       # Card component
│   │   ├── Header.tsx         # Header component
│   │   └── Footer.tsx         # Footer component
│   └── lib/
│       └── utils.ts           # Utility functions
├── docs/                      # Extensive project documentation
├── public/                    # Static assets
├── package.json
├── next.config.ts
├── tsconfig.json
└── tailwind config files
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

## Notes
- The application is currently displaying a landing page for an off-market property exchange platform
- Components use Tailwind CSS for styling
- The project appears to be designed for a larger system with multiple microservices (see docs)
- Current implementation is frontend-only; backend services are documented but not yet implemented
