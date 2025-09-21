import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QdrantClient } from '@qdrant/js-client-rest';
import { DocumentService } from '../documents/document.service';
import { randomUUID } from 'crypto';
import * as fs from 'fs';
// NOTE: Prefer LlamaIndex loaders (e.g., LlamaParse) for PDF/DOCX instead of manual parsers
import { Document as LIDocument, SimpleNodeParser } from 'llamaindex';
import { GoogleGenAI } from '@google/genai';

interface IngestParams {
  documentId: string;
  path: string;
  filename: string;
  mimeType: string;
}

interface QueryParams {
  query: string;
  documentId?: string;
  documentIds?: string[];
}

interface Citation {
  page?: number;
  section?: string;
  snippet: string;
}

interface QueryResult {
  answer: string;
  citations: Citation[];
}

@Injectable()
export class RagService {
  private readonly logger = new Logger(RagService.name);
  private readonly qdrant: QdrantClient;
  private readonly collection: string;
  private readonly genai: GoogleGenAI;

  constructor(
    private readonly config: ConfigService,
    private readonly documents: DocumentService,
  ) {
    const qdrantUrl: string = this.config.get<string>(
      'QDRANT_URL',
      'http://localhost:6333',
    );
    this.collection = this.config.get<string>(
      'QDRANT_COLLECTION',
      'chat-document',
    );
    this.qdrant = new QdrantClient({ url: qdrantUrl });
    this.genai = new GoogleGenAI({
      apiKey: this.config.get<string>('GEMINI_API_KEY') ?? '',
    });
  }

  async ensureCollection(): Promise<void> {
    try {
      const exists = await this.qdrant
        .getCollection(this.collection)
        .then(() => true)
        .catch(() => false);
      if (!exists) {
        await this.qdrant.createCollection(this.collection, {
          vectors: { size: 768, distance: 'Cosine' },
        });
        this.logger.log(`Created Qdrant collection ${this.collection}`);
      }
    } catch (error) {
      this.logger.error('Failed ensuring Qdrant collection', error as Error);
      throw error;
    }
  }

  async ingest(params: IngestParams): Promise<void> {
    await this.ensureCollection();
    const text: string = this.extractText(params.path, params.mimeType);

    await this.documents.updateContent(params.documentId, text);

    const parser = new SimpleNodeParser({ chunkSize: 1000, chunkOverlap: 150 });
    const nodes = parser.getNodesFromDocuments([
      new LIDocument({
        text,
        metadata: { documentId: params.documentId, filename: params.filename },
      }),
    ]);
    const chunks: string[] = nodes.map((n: { getText: () => string }) =>
      n.getText(),
    );

    const embedModelName: string =
      this.config.get<string>('EMBEDDING_MODEL') ?? 'text-embedding-004';

    const batches: {
      id: string;
      vector: number[];
      payload: Record<string, unknown>;
    }[] = [];

    for (let i = 0; i < chunks.length; i++) {
      const content: string = chunks[i];
      const vector: number[] = await this.embedText(embedModelName, content);
      batches.push({
        id: randomUUID(),
        vector,
        payload: {
          documentId: params.documentId,
          filename: params.filename,
          text: content,
          chunkIndex: i,
        },
      });
    }

    if (batches.length > 0) {
      await this.qdrant.upsert(this.collection, {
        wait: true,
        points: batches.map((b) => ({
          id: b.id,
          vector: b.vector,
          payload: b.payload,
        })),
      });
    }
  }

  async query(params: QueryParams): Promise<QueryResult> {
    await this.ensureCollection();

    const modelName: string = this.config.get<string>(
      'LLM_MODEL',
      'gemini-1.5-flash',
    );
    const embedModelName: string = this.config.get<string>(
      'EMBEDDING_MODEL',
      'text-embedding-004',
    );

    const vector: number[] = await this.embedText(embedModelName, params.query);

    let filter: Record<string, unknown> | undefined;
    if (params.documentIds && params.documentIds.length > 0) {
      filter = {
        should: params.documentIds.map((id) => ({
          key: 'documentId',
          match: { value: id },
        })),
      } as Record<string, unknown>;
    } else if (params.documentId) {
      filter = {
        must: [{ key: 'documentId', match: { value: params.documentId } }],
      } as Record<string, unknown>;
    }

    const search = await this.qdrant.search(this.collection, {
      vector,
      limit: 8,
      with_payload: true,
      filter,
    });

    const contexts: string[] = (search ?? [])
      .map((r) => (r?.payload as Record<string, unknown>)?.text as string)
      .filter(Boolean)
      .slice(0, 8);

    const prompt = `Bạn là trợ lý AI. Trả lời bằng tiếng Việt, súc tích và chính xác.\nSử dụng ngữ cảnh dưới đây nếu phù hợp, và trích dẫn ngắn trích từ ngữ cảnh khi cần.\n\nNgữ cảnh:\n${contexts.map((c, idx) => `(${idx + 1}) ${c}`).join('\n\n')}\n\nCâu hỏi: ${params.query}`;

    const answerText: string = await this.generateText(modelName, prompt);

    const citations: Citation[] = contexts
      .slice(0, 3)
      .map((snippet) => ({ snippet }));
    return { answer: answerText, citations };
  }

  private extractText(path: string, mimeType: string): string {
    if (mimeType.startsWith('text/')) {
      return fs.readFileSync(path, 'utf8');
    }
    throw new Error(
      `Unsupported file type ${mimeType}. Enable LlamaIndex loaders (e.g., LlamaParse) to handle PDFs/DOCX without manual parsers.`,
    );
  }

  private async embedText(model: string, content: string): Promise<number[]> {
    const response = await this.genai.models.embedContent({
      model,
      contents: [{ role: 'user', parts: [{ text: content }] }],
    });
    return response.embeddings?.[0]?.values ?? [];
  }

  private async generateText(model: string, prompt: string): Promise<string> {
    const response = await this.genai.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  }
}
