
import { Injectable } from '@nestjs/common';
import { encode, decode } from 'gpt-tokenizer';

export interface TextChunk {
  chunkIndex: number;
  content: string;
  tokenCount: number;
}

@Injectable()
export class ChunkingService {
  private readonly CHUNK_SIZE = 500;
  private readonly CHUNK_OVERLAP = 50;

  chunkText(text: string): TextChunk[] {
    if (!text || !text.trim()) {
      return [];
    }

    // Convert text into tokens
    const tokens = encode(text);

    const chunks: TextChunk[] = [];

    let startIndex = 0;
    let chunkIndex = 0;

    while (startIndex < tokens.length) {
      // Calculate the end position of the current chunk
      const endIndex = Math.min(
        startIndex + this.CHUNK_SIZE,
        tokens.length,
      );

      // Extract tokens for this chunk
      const chunkTokens = tokens.slice(
        startIndex,
        endIndex,
      );

      // Convert tokens back into readable text
      const chunkContent = decode(chunkTokens);

      chunks.push({
        chunkIndex,
        content: chunkContent,
        tokenCount: chunkTokens.length,
      });

      chunkIndex++;

      // Move forward while retaining overlapping tokens
      startIndex += this.CHUNK_SIZE - this.CHUNK_OVERLAP;
    }

    return chunks;
  }
}
