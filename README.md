# VIVAI - AI Interview Preparation Assistant

An intelligent interview preparation platform powered by AI agents to help candidates ace their technical interviews.

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL database (Supabase)
- Gemini API key

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Set your `GEMINI_API_KEY`
   - Configure your Supabase database credentials

3. Push database schema:
   ```bash
   npx prisma db push --schema=./server/prisma/schema.prisma
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

## Features

- AI-powered interview question generation
- Real-time interview coaching
- Performance analytics and progress tracking
- Resume-based interview customization
- Multi-agent workflow for comprehensive preparation
