
import {
  Body,
  Controller,
  Post,
  BadRequestException,
} from '@nestjs/common';

import { EmbeddingService } from './embedding.service';

@Controller('embeddings')
export class EmbeddingsController {
  constructor(
    private readonly embeddingService: EmbeddingService,
  ) {}

  // ==========================================
  // GENERATE TEXT EMBEDDING
  // ==========================================

  @Post('generate')
  async generateEmbedding(
    @Body('text') text: string,
  ) {
    if (!text || !text.trim()) {
      throw new BadRequestException(
        'Text is required',
      );
    }

    const embedding =
      await this.embeddingService.generateEmbedding(text);

    return {
      message: 'Embedding generated successfully',
      dimensions: embedding.length,
      embedding,
    };
  }
}
