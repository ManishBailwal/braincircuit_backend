
import {
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';

import { PDFParse } from 'pdf-parse';

@Injectable()
export class PdfExtractionService {
  async extractText(fileUrl: string): Promise<string> {
    let parser: PDFParse | undefined;

    try {
      // 1. Download PDF from Cloudinary
      const response = await fetch(fileUrl);

      if (!response.ok) {
        throw new Error(
          `Failed to download PDF: ${response.status}`,
        );
      }

      // 2. Convert response into Buffer
      const arrayBuffer = await response.arrayBuffer();

      const buffer = Buffer.from(arrayBuffer);

      // 3. Initialize PDF parser
      parser = new PDFParse({
        data: buffer,
      });

      // 4. Extract text
      const result = await parser.getText();

      // 5. Return extracted text
      if (!result.text || !result.text.trim()) {
        throw new Error(
          'No extractable text found in PDF',
        );
      }

      return result.text;

    } catch (error) {
      console.error('PDF extraction failed:', error);

      throw new InternalServerErrorException(
        'Failed to extract text from PDF',
      );

    } finally {
      // 6. Release parser resources
      if (parser) {
        await parser.destroy();
      }
    }
  }
}
