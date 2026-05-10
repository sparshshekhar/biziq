# BizIQ — AI Business Intelligence Platform

> Upload your business documents and chat with them using AI. Built with Next.js, TypeScript, PostgreSQL + pgvector, and Groq LLaMA 3.

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=next.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)

## What is BizIQ?

BizIQ lets businesses upload PDF reports and CSV data files, then ask questions about them in plain English. The AI finds the most relevant parts of your documents and generates accurate, cited answers.

**Example:** Upload your sales CSV → Ask "Which product had the highest revenue in Q3?" → Get an instant AI answer with the source cited.

## Features

- 🔐 Full authentication — signup, login, JWT cookies, protected routes
- 📄 Upload PDF and CSV files
- 🧠 RAG pipeline — chunk → embed → store → semantic search
- 💬 AI chat powered by Groq LLaMA 3.3 70B
- 📍 Source citations — every answer shows which document it came from
- 🗑️ Document management — upload and delete documents
- 📊 Dashboard with live stats
- 🔒 Per-user data isolation — users only see their own documents

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, shadcn/ui |
| Backend | Next.js API Routes, Node.js |
| Database | PostgreSQL + pgvector |
| AI Model | Groq LLaMA 3.3 70B |
| Embeddings | HuggingFace sentence-transformers/all-MiniLM-L6-v2 |
| Auth | JWT + bcrypt |
| DevOps | Docker, AWS (EC2, RDS, S3) |

## How the RAG Pipeline Works

PDF/CSV Upload
↓
Parse & Extract Text
↓
Split into 500-word chunks
↓
Generate 384-dim embeddings (HuggingFace)
↓
Store in PostgreSQL + pgvector
↓
User asks a question
↓
Embed the question
↓
Find top 5 similar chunks (cosine similarity)
↓
Send chunks + question to Groq LLaMA 3
↓
Return answer with source citations


## Running Locally

### Prerequisites
- Node.js 18+
- Docker Desktop

### Setup

1. Clone the repo
```bash
git clone https://github.com/sparshshekhar/biziq.git
cd biziq
```

2. Install dependencies
```bash
npm install
```

3. Create `.env.local` in the root
```env
DATABASE_URL=postgresql://biziq_user:biziq_pass@localhost:5432/biziq_db
JWT_SECRET=your-secret-key
GROQ_API_KEY=your-groq-key
HUGGINGFACE_API_KEY=your-hf-key
NEXT_PUBLIC_APP_URL=http://localhost:3001
```

4. Start the database
```bash
docker-compose up -d
```

5. Run the app
```bash
npm run dev
```

6. Open `http://localhost:3001`

## Project Structure

src/
├── app/
│   ├── (auth)/          # Login & signup pages
│   ├── (dashboard)/     # Protected dashboard pages
│   │   ├── dashboard/   # Main dashboard + stats
│   │   ├── upload/      # File upload interface
│   │   └── chat/        # AI chat interface
│   └── api/             # Backend API routes
│       ├── auth/        # signup, login, logout, me
│       ├── documents/   # upload, list, delete
│       └── chat/        # AI chat endpoint
├── lib/
│   ├── db.ts            # PostgreSQL connection
│   ├── embeddings.ts    # HuggingFace embeddings + chunking
│   ├── groq.ts          # Groq LLM client
│   ├── parser.ts        # PDF + CSV parsing
│   └── search.ts        # pgvector semantic search
├── middleware/
│   └── auth.ts          # JWT verification
└── types/
└── index.ts         # TypeScript interfaces


## Live Demo
🚀 Live on AWS EC2: http://13.234.59.69:3000
