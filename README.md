# 🎃 Skeleton Crew - AI Team Task Breakdown Generator

Halloween-themed AI-powered project planning tool that breaks down projects into epics, tasks, and role assignments.

## Setup

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. **Backend Setup**
```bash
cd backend
npm install
```

Create `backend/.env`:
```
PORT=3001
LLM_API_URL=https://api.openai.com/v1/chat/completions
LLM_API_KEY=your_api_key_here
DEV_FALLBACK=false
```

2. **Frontend Setup**
```bash
cd frontend
npm install
```

Create `frontend/.env`:
```
VITE_API_URL=http://localhost:3001
```

### Running

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
cd frontend
npm run dev
```

Visit `http://localhost:5173`

## LLM Integration

The app calls your configured `LLM_API_URL` with OpenAI-compatible format. Works with:
- OpenAI GPT-4/3.5
- Azure OpenAI
- Local models (Ollama, LM Studio)
- Any OpenAI-compatible endpoint

Set `DEV_FALLBACK=true` for development without LLM access.

## Features

- 🎃 Halloween theme toggle
- 📊 Collapsible task tree with dependencies
- 👻 Fun Halloween role assignments
- 📤 Export to Markdown & CSV
- ⚡ Real-time LLM integration
