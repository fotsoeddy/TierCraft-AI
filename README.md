# TierCraft AI - Pricing Optimizer Agent

TierCraft AI is an AI SaaS Pricing Optimizer Agent that generates 3 pricing tiers (Starter/Pro/Business) for a SaaS idea using LangGraph orchestration and OpenAI o4-mini.

## Tech Stack

- **Backend**: FastAPI (Python), LangGraph, OpenAI SDK
- **Frontend**: Next.js (App Router), TypeScript, TailwindCSS
- **Orchestration**: LangGraph

## Prerequisites

- Python 3.10+
- Node.js 18+
- OpenAI API Key

## Setup Instructions

### Backend Setup

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```
5. Add your `OPENAI_API_KEY` to the `.env` file.
6. Run the FastAPI server:
   ```bash
   python -m app.main
   ```

### Frontend Setup

1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```

## Usage

1. Open the frontend in your browser (usually `http://localhost:3000`).
2. Enter your product details and features.
3. Click "Generate Pricing".
4. If you want a more competitive price point, click "Make it cheaper".
