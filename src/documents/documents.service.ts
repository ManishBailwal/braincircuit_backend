
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { DocumentStatus } from '@prisma/client';

import { DocumentsRepository } from './documents.repository';

import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { TextCleaningService } from '../pdf-processing/text-cleaning.service';
import { ChunkingService } from '../pdf-processing/chunking.service';
import { PdfExtractionService } from '../pdf-processing/pdf-extraction.service';

@Injectable()
export class DocumentsService {
  constructor(
    private readonly documentsRepository: DocumentsRepository,
    private readonly cloudinaryService: CloudinaryService,
    private readonly pdfExtractionService: PdfExtractionService,
    private readonly textCleaningService: TextCleaningService,
    private readonly chunkingService: ChunkingService,
  ) {}

  // ==========================================
  // UPLOAD DOCUMENT
  // ==========================================

  async upload(
    file: Express.Multer.File,
    userId: string,
  ) {
    // 1. Check if file was provided
    if (!file) {
      throw new BadRequestException(
        'PDF file is required',
      );
    }

    // 2. Validate file type
    if (file.mimetype !== 'application/pdf') {
      throw new BadRequestException(
        'Only PDF files are allowed',
      );
    }

    // 3. Upload PDF to Cloudinary
    const uploadedFile =
      await this.cloudinaryService.uploadFile(file);

    // 4. Create document record in PostgreSQL
    const document =
      await this.documentsRepository.createDocument({
        fileName: uploadedFile.public_id,
        originalName: file.originalname,
        filePath: uploadedFile.secure_url,
        mimeType: file.mimetype,
        fileSize: file.size,
        userId,
      });

    // 5. Start PDF processing in background
    void this.processDocument(document.id, userId);

    // 6. Return upload response immediately
    return {
      message: 'Document uploaded successfully',
      document: {
        id: document.id,
        originalName: document.originalName,
        fileSize: document.fileSize,
        mimeType: document.mimeType,
        status: document.status,
      },
    };
  }

  // ==========================================
  // PROCESS DOCUMENT
  // ==========================================

  private async processDocument(
    documentId: string,
    userId: string,
  ): Promise<void> {
    try {
      // 1. Find document and verify ownership
      const document =
        await this.documentsRepository.findDocumentByIdAndUserId(
          documentId,
          userId,
        );

      if (!document) {
        console.error(
          `Document not found: ${documentId}`,
        );
        return;
      }

      // 2. Update document status to PROCESSING
      await this.documentsRepository.updateDocument(
        documentId,
        {
          status: DocumentStatus.PROCESSING,
        },
      );

      // 3. Extract text from Cloudinary PDF
      const extractedText =
        await this.pdfExtractionService.extractText(
          document.filePath,
        );

      console.log(
        `PDF extraction successful: ${document.originalName}`,
      );

      console.log(
        `Extracted characters: ${extractedText.length}`,
      );

      // 4. Clean extracted text
      const cleanedText =
        this.textCleaningService.cleanText(extractedText);

      console.log('Text cleaning successful');

      console.log(
        `Raw characters: ${extractedText.length}`,
      );

      console.log(
        `Cleaned characters: ${cleanedText.length}`,
      );

      // 5. Generate chunks
      const chunks =
        this.chunkingService.chunkText(cleanedText);

      console.log('Text chunking successful');
      console.log(`Total chunks generated: ${chunks.length}`);

      chunks.forEach((chunk) => {
        console.log({
          chunkIndex: chunk.chunkIndex,
          tokenCount: chunk.tokenCount,
          contentPreview: chunk.content.substring(0, 100),
        });
      });

      // 6. Prepare chunks for database insertion
      const chunkData = chunks.map((chunk) => ({
        chunkIndex: chunk.chunkIndex,
        content: chunk.content,
        tokenCount: chunk.tokenCount,
        documentId: document.id,
      }));

      // 7. Save chunks in PostgreSQL
      if (chunkData.length > 0) {
        const savedChunks =
          await this.documentsRepository.createChunks(chunkData);

        console.log(
          `Successfully saved ${savedChunks.count} chunks in PostgreSQL`,
        );
      } else {
        throw new Error(
          'No chunks generated from the PDF',
        );
      }

      // 8. Update document status to READY
      await this.documentsRepository.updateDocument(
        documentId,
        {
          status: DocumentStatus.READY,
          processedAt: new Date(),
        },
      );

      console.log(
        `Document processing completed successfully: ${documentId}`,
      );

    } catch (error) {
      console.error(
        `Document processing failed: ${documentId}`,
        error,
      );

      // Mark document as FAILED
      try {
        await this.documentsRepository.updateDocument(
          documentId,
          {
            status: DocumentStatus.FAILED,
          },
        );
      } catch (statusError) {
        console.error(
          `Failed to update document status: ${documentId}`,
          statusError,
        );
      }
    }
  }

  // ==========================================
  // GET ALL DOCUMENTS
  // ==========================================

  async getDocuments(userId: string) {
    return this.documentsRepository.findDocumentsByUserId(
      userId,
    );
  }

  // ==========================================
  // GET SINGLE DOCUMENT
  // ==========================================

  async getDocument(
    id: string,
    userId: string,
  ) {
    const document =
      await this.documentsRepository.findDocumentByIdAndUserId(
        id,
        userId,
      );

    if (!document) {
      throw new NotFoundException(
        'Document not found',
      );
    }

    return document;
  }

  // ==========================================
  // DELETE DOCUMENT
  // ==========================================

  async deleteDocument(
    id: string,
    userId: string,
  ) {
    const document =
      await this.documentsRepository.findDocumentByIdAndUserId(
        id,
        userId,
      );

    if (!document) {
      throw new NotFoundException(
        'Document not found',
      );
    }

    // Delete file from Cloudinary
    await this.cloudinaryService.deleteFile(
      document.fileName,
    );

    // Delete document from PostgreSQL
    // Related chunks will be deleted through Cascade
    await this.documentsRepository.deleteDocument(id);

    return {
      message: 'Document deleted successfully',
    };
  }
}
