# 📚 Chat Document - AI Document Q&A Application

Ứng dụng upload tài liệu và hỏi đáp bằng AI, được xây dựng với NestJS và NextJS trong cùng một monorepo.

## 🏗️ Kiến trúc tổng thể

- **Monorepo**: Sử dụng Nx để quản lý cả NestJS và NextJS
- **Shared source**: Chia sẻ types, interfaces, constants giữa frontend và backend
- **Type-safe**: Toàn bộ dự án sử dụng TypeScript

## 🎯 Backend (NestJS)

### Core Framework

- **NestJS** - Framework chính cho API
- **TypeScript** - Ngôn ngữ lập trình
- **Node.js** - Runtime environment

### Database & ORM

- **PostgreSQL** - Database chính
- **Prisma** - ORM và database toolkit
- **Redis** - Cache và session storage

### File Upload & Storage

- **Multer** - Middleware upload files
- **Local File System** - Lưu trữ files trên server
- **Sharp** - Xử lý và resize hình ảnh

### AI Integration

- **OpenAI API** - GPT models cho Q&A
- **LangChain** - Framework AI workflows
- **Pinecone** - Vector database cho embeddings
- **PDF-parse** - Trích xuất text từ PDF
- **Mammoth** - Xử lý Word documents

### Authentication & Security

- **JWT** - JSON Web Token authentication
- **Passport.js** - Authentication strategies
- **bcrypt** - Password hashing
- **Helmet** - Security headers
- **Class-validator** - Input validation

### API & Documentation

- **Swagger/OpenAPI** - API documentation
- **Class-transformer** - Data transformation

## 🎨 Frontend (NextJS)

### Core Framework

- **Next.js 14** - React framework với App Router
- **TypeScript** - Type safety
- **React 18** - UI library

### UI & Styling

- **Tailwind CSS** - Utility-first CSS framework
- **Shadcn/ui** - Component library
- **Lucide React** - Icon library
- **Framer Motion** - Animations

### State Management

- **Zustand** - Lightweight state management
- **TanStack Query** - Server state management
- **React Hook Form** - Form handling với validation

### File Upload UI

- **React Dropzone** - Drag & drop file upload
- **React PDF** - PDF preview component
- **File viewer components** - Hiển thị documents

## 🛠️ Development Tools

### Monorepo Management

- **Nx** - Monorepo tooling và build system
- **Turborepo** - Alternative monorepo solution

### Code Quality

- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Husky** - Git hooks
- **Lint-staged** - Pre-commit linting

### Testing

- **Jest** - Testing framework
- **Supertest** - API testing
- **React Testing Library** - Component testing
- **Playwright** - End-to-end testing

## 🚀 DevOps & Deployment

### Environment Management

- **Docker** - Containerization
- **Docker Compose** - Local development environment
- **Environment variables** - Configuration management

### Deployment

- **Vercel** - Frontend deployment
- **Railway/Render** - Backend deployment
- **GitHub Actions** - CI/CD pipeline

## 📦 Additional Libraries

### Document Processing

- **PDF-parse** - PDF text extraction
- **Mammoth** - Word document processing
- **Papa Parse** - CSV processing
- **Multer** - File upload handling

### Utilities

- **Date-fns** - Date manipulation
- **Zod** - Runtime validation
- **Axios** - HTTP client
- **Socket.io** - Real-time communication (optional)

## 📁 Cấu trúc thư mục

```
chat-document/
├── apps/
│   ├── api/                 # NestJS backend
│   │   ├── src/
│   │   │   ├── modules/     # Feature modules
│   │   │   ├── common/      # Shared utilities
│   │   │   └── main.ts      # Application entry
│   │   └── prisma/          # Database schema
│   └── web/                 # NextJS frontend
│       ├── src/
│       │   ├── app/         # App Router pages
│       │   ├── components/  # React components
│       │   ├── lib/         # Utilities
│       │   └── types/       # TypeScript types
│       └── public/          # Static assets
├── libs/
│   ├── shared/              # Shared types, interfaces
│   ├── database/            # Database schemas và migrations
│   ├── ai/                  # AI utilities và services
│   └── ui/                  # Shared UI components
├── tools/                   # Build tools, scripts
├── docs/                    # Documentation
└── package.json             # Root package.json
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- Git

### Installation

```bash
# Clone repository
git clone <repository-url>
cd chat-document

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env

# Start development servers
npm run dev
```

### Available Scripts

```bash
# Development
npm run dev          # Start all apps in development mode
npm run dev:api      # Start only backend
npm run dev:web      # Start only frontend

# Build
npm run build        # Build all apps
npm run build:api    # Build backend only
npm run build:web    # Build frontend only

# Testing
npm run test         # Run all tests
npm run test:api     # Run backend tests
npm run test:web     # Run frontend tests

# Database
npm run db:migrate   # Run database migrations
npm run db:seed      # Seed database with sample data
```

## 🔧 Configuration

### Environment Variables

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/chat_document"
REDIS_URL="redis://localhost:6379"

# AI (LlamaIndex + Gemini + Qdrant)
GEMINI_API_KEY="your-gemini-api-key"
LLM_PROVIDER="gemini"
LLM_MODEL="gemini-1.5-flash"
EMBEDDING_PROVIDER="gemini"
EMBEDDING_MODEL="text-embedding-004"
QDRANT_URL="http://localhost:6333"
QDRANT_COLLECTION="chat-document"

# File Storage
UPLOAD_PATH="./uploads"
MAX_FILE_SIZE=10485760  # 10MB

# JWT
JWT_SECRET="your-jwt-secret"
JWT_EXPIRES_IN="7d"
```

### RAG with LlamaIndex, Gemini, Qdrant

Backend details live in `apps/api/README.md`.
Quickstart:

1. Qdrant is provisioned via Docker Compose (service `qdrant`, REST at 6333).
2. Fill Gemini key and Qdrant URL/collection in `.env` files.
   - Library used: `@google/genai`
3. Start backend and frontend:

```bash
npm run dev
```

4. Upload documents via `POST /upload` (or UI), then ask via `POST /chat/message`.

## 📋 Features

### Core Features

- ✅ Upload multiple document types (PDF, Word, CSV, etc.)
- ✅ AI-powered document Q&A
- ✅ User authentication and authorization
- ✅ Document management and organization
- ✅ Real-time chat interface
- ✅ Document preview and search

### Advanced Features

- 🔄 Document versioning
- 📊 Analytics and usage tracking
- 🔍 Advanced search capabilities
- 📱 Mobile responsive design
- 🌐 Multi-language support
- 🔐 Role-based access control

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

If you have any questions or need help, please:

- Open an issue on GitHub
- Contact the development team
- Check the documentation in the `docs/` folder
