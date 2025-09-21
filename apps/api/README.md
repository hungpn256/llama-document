<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## LlamaIndex + Qdrant + Gemini Integration Guide

This backend exposes upload, document and chat APIs using NestJS. This guide explains how to integrate Retrieval-Augmented Generation (RAG) with LlamaIndex, using Gemini for both chat and embeddings, and Pinecone as the vector database.

### Why this stack

- LlamaIndex JS: simple RAG orchestration in TypeScript
- Gemini: fast, low-cost chat and `text-embedding-004` multilingual embeddings
- Qdrant: production-ready vector DB (Docker-friendly, HNSW, filters)

---

## 1) Prerequisites

- Node.js 18+
- Docker (optional) for Postgres/Redis already in this repo
- Accounts/keys: Gemini, Pinecone
- Existing modules here: `upload`, `documents`, `chat`

---

## 2) Environment variables

Copy `apps/api/env.example` to your `.env` and fill these keys:

```env
# LLM + Embedding (Gemini)
GEMINI_API_KEY=""
LLM_PROVIDER="gemini"
LLM_MODEL="gemini-1.5-flash"
EMBEDDING_PROVIDER="gemini"
EMBEDDING_MODEL="text-embedding-004"

# LlamaIndex
LLAMAINDEX_LOG_LEVEL="INFO"

# Qdrant
QDRANT_URL="http://localhost:6333"     # in Docker: http://qdrant:6333
QDRANT_COLLECTION="chat-document"
```

Notes:

- Qdrant runs locally via Docker Compose (service name `qdrant`).
- Keep Postgres for metadata and chat history; vectors live in Qdrant.

---

## 3) Install packages

```bash
npm i llamaindex @qdrant/js-client-rest @google/genai
```

Optional (rerankers, tracing, queues):

```bash
npm i cohere-ai bullmq
```

---

## 4) Architecture overview

- Upload flow (`UploadService.processUploadedFile`):
  1. Save file metadata in Postgres via `DocumentService.create`
  2. Enqueue an ingest job (or call ingest directly in dev)
  3. Ingest: extract text → chunk → embed (Gemini) → upsert to Qdrant with metadata `{ documentId, page, section }`

- Chat flow (`ChatController.sendMessage`):
  1. Save user message
  2. Run RAG: retrieve top chunks from Qdrant filtered by `documentId` (if provided)
  3. Generate with Gemini using retrieved context, stream back
  4. Save assistant message (include citations)

---

## 5) LlamaIndex setup (conceptual)

Create a `rag` module with a `RagService` and wire it into `upload` and `chat` modules.

```ts
// rag/rag.service.ts (outline)
import { Injectable } from '@nestjs/common';
import { QdrantClient } from '@qdrant/js-client-rest';
import {
  VectorStoreIndex,
  storageContextFromDefaults,
  Document as LIDocument,
  nodeParserFromDefaults,
} from 'llamaindex';

@Injectable()
export class RagService {
  constructor(/* inject ConfigService, etc. */) {}

  async ensureIndex(): Promise<void> {
    /* create Qdrant collection if missing (dev) */
  }

  async ingestDocument(params: {
    documentId: string;
    text: string;
    filename: string;
  }): Promise<void> {
    // 1) chunk
    // 2) embed with Gemini
    // 3) upsert to Qdrant with metadata
  }

  async query(params: { query: string; documentId?: string }): Promise<{
    answer: string;
    citations: Array<{ page?: number; section?: string; snippet: string }>;
  }> {
    // 1) retrieve from Qdrant (filter by documentId)
    // 2) generate with Gemini + context
    return { answer: '', citations: [] };
  }
}
```

Key LlamaIndex concepts:

- Node parser: set chunk size ~1000 tokens, overlap ~150
- VectorStoreIndex: backed by Pinecone via storage context
- Metadata: always include `documentId` to scope retrieval per document

---

## 6) Pinecone index configuration

Recommended serverless settings:

- Dimension: 768 (Gemini `text-embedding-004`), metric: cosine, pods: serverless
- Metadata schema sample: `{ documentId: string, page?: number, section?: string, filename: string }`

Create the index once in dashboard or via SDK. Name must match `PINECONE_INDEX_NAME`.

---

## 7) Document ingestion

Use the existing file extractors:

- PDF: `pdf-parse`
- DOCX: `mammoth`
- TXT: read as UTF-8

Suggested pipeline:

1. Extract full text + page splits (if available)
2. Normalize whitespace
3. Chunk (size 1000, overlap 150)
4. Embed via Gemini `text-embedding-004` (batch for throughput)
5. Upsert to Pinecone with ids like `${documentId}:${chunkIndex}` and metadata

For production, run this in a queue worker (BullMQ) to avoid blocking requests.

---

## 8) Retrieval and answer generation

Parameters to tune:

- topK = 8 (start), rerank if needed
- Filter by `documentId` when present
- Max context tokens ≈ 2000–3000 for response quality

Return citations including chunk snippet and `page/section` to UI.

---

## 9) Wiring into existing modules

- `UploadService.processUploadedFile` → after DB save, call `RagService.ingestDocument` (or enqueue)
- `ChatController.sendMessage` → replace placeholder with `RagService.query`
- Store assistant message content; optionally store citations in a JSON column (extend Prisma if needed)

---

## 10) Local testing

```bash
cp apps/api/env.example apps/api/.env
# Fill Gemini and Pinecone keys
npm run start:dev

# Upload documents via POST /upload
# Ask questions via POST /chat/message
```

---

## Troubleshooting

- Empty results: verify Pinecone index name/region and that embeddings are 768-d for Gemini 004
- Slow responses: reduce topK, enable batching for embedding, cache with Redis
- Mixed documents: ensure `documentId` filter during retrieval

## Project setup

```bash
$ yarn install
```

## Compile and run the project

```bash
# development
$ yarn run start

# watch mode
$ yarn run start:dev

# production mode
$ yarn run start:prod
```

## Run tests

```bash
# unit tests
$ yarn run test

# e2e tests
$ yarn run test:e2e

# test coverage
$ yarn run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ yarn install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
