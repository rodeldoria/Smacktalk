# The Shame Book

**Immortalize Their Failure in Print**

A fantasy football championship loser book generator that creates personalized, AI-generated coffee table books roasting the championship loser.

## Features

- **Screenshot Upload & OCR Extraction** - Upload fantasy app screenshots (ESPN, Yahoo, Sleeper, NFL) and extract stats automatically using Claude Vision
- **AI Story Generation** - Multi-chapter roast book generated via Claude API with adjustable intensity levels
- **AI Cover Generation** - Polished, professional book covers via Replicate (Flux/SDXL)
- **Book Storage & History** - Track championship losers across seasons with league management
- **Print-Ready Export** - Generate PDFs compatible with Lulu Publishing

## Tech Stack

- **Frontend:** React + TypeScript + Vite
- **Styling:** Tailwind CSS + shadcn/ui
- **Backend:** Node.js + Express
- **Database:** Supabase (PostgreSQL + Auth + Storage)
- **AI Text:** Claude API (Anthropic)
- **AI Images:** Replicate API (Flux)
- **PDF Generation:** @react-pdf/renderer

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- Anthropic API key
- Replicate API token

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-repo/shame-book.git
cd shame-book
```

2. Install dependencies:
```bash
npm install
```

3. Copy the environment file and add your credentials:
```bash
cp .env.example .env
```

4. Set up the database:
   - Create a new Supabase project
   - Run the SQL from `supabase/schema.sql` in the SQL editor
   - Create storage buckets: `loser-photos`, `book-covers`, `book-assets`, `screenshots`, `generated-pdfs`

5. Start the development server:
```bash
npm run dev
```

This starts both the frontend (port 5173) and backend (port 3001) concurrently.

## Project Structure

```
shame-book/
├── src/
│   ├── components/       # React components
│   │   ├── ui/          # shadcn/ui components
│   │   ├── layout/      # Layout components
│   │   ├── book/        # Book-related components
│   │   ├── upload/      # Upload components
│   │   ├── creator/     # Book creator components
│   │   └── shared/      # Shared components
│   ├── pages/           # Page components
│   ├── stores/          # Zustand stores
│   ├── services/        # API services
│   ├── hooks/           # Custom hooks
│   ├── lib/             # Utilities
│   └── types/           # TypeScript types
├── server/
│   ├── routes/          # Express routes
│   ├── services/        # Backend services (AI, PDF)
│   └── middleware/      # Express middleware
└── supabase/
    └── schema.sql       # Database schema
```

## Environment Variables

```env
# Supabase
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# AI Services
ANTHROPIC_API_KEY=your_claude_api_key
REPLICATE_API_TOKEN=your_replicate_token

# App
VITE_APP_URL=http://localhost:5173
PORT=3001
```

## Book Creation Workflow

1. **Upload Screenshots** - Drag & drop fantasy app screenshots
2. **Review Data** - AI extracts and you verify matchup/player data
3. **Customize** - Set roast intensity, cover style, add custom roasts
4. **Generate** - AI creates story chapters and cover art
5. **Export** - Download PDF or export for Lulu Publishing

## Roast Intensity Levels

- **Mild** - Gentle teasing, good-natured ribbing
- **Medium** - Solid roasting with clever burns
- **Savage** - Brutal takedowns, no mercy
- **Biblical** - Epic, grandiose style with mythological flair

## Cover Styles

- **Sports Illustrated** - Bold magazine cover parody
- **Vintage Trophy** - Classic oil painting aesthetic
- **Modern Minimal** - Clean, sophisticated design
- **Epic Fantasy** - Dramatic fantasy novel style

## API Routes

```
POST   /api/auth/signup              - Create account
POST   /api/auth/login               - Login
GET    /api/books                    - Get user's shame books
POST   /api/books                    - Create new shame book
GET    /api/books/:id                - Get specific book
POST   /api/books/:id/extract        - Run OCR extraction
POST   /api/books/:id/generate-story - Generate AI story
POST   /api/books/:id/generate-cover - Generate AI cover
POST   /api/books/:id/generate-pdf   - Generate print-ready PDF
POST   /api/books/:id/export-lulu    - Export for Lulu Publishing
```

## License

MIT
