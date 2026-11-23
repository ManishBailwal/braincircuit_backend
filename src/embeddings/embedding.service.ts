
import {
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class EmbeddingService {
  private readonly genAI: GoogleGenAI;

  private readonly MODEL = 'gemini-embedding-2';

  private readonly DIMENSIONS = 768;

  constructor(
    private readonly configService: ConfigService,
  ) {
    const apiKey =
      this.configService.getOrThrow<string>('GEMINI_API_KEY');

    this.genAI = new GoogleGenAI({
      apiKey,
    });
  }

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      if (!text || !text.trim()) {
        throw new Error('Text cannot be empty');
      }

      const response = await this.genAI.models.embedContent({
        model: this.MODEL,
        contents: `title: none | text: ${text}`,
        config: {
          outputDimensionality: this.DIMENSIONS,
        },
      });

      const embedding = response.embeddings?.[0]?.values;

      if (!embedding) {
        throw new Error('No embedding returned from Gemini');
      }

      if (embedding.length !== this.DIMENSIONS) {
        throw new Error(
          `Expected ${this.DIMENSIONS} dimensions, received ${embedding.length}`,
        );
      }

      console.log('Embedding generated successfully');
      console.log(`Embedding dimensions: ${embedding.length}`);

      return embedding;

    } catch (error) {
      console.error('Embedding generation failed:', error);

      throw new InternalServerErrorException(
        'Failed to generate text embedding',
      );
    }
  }
}
