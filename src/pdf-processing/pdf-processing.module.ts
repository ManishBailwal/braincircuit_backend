import { Module } from '@nestjs/common';
import { PdfExtractionService } from './pdf-extraction.service';
import { TextCleaningService } from './text-cleaning.service';
import { ChunkingService } from './chunking.service';

@Module({
  providers: [
    PdfExtractionService,
    TextCleaningService,
    ChunkingService,
  ],
  exports: [
    PdfExtractionService,
    TextCleaningService,
    ChunkingService,
  ],
})
export class PdfProcessingModule {}