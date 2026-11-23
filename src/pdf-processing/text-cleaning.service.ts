
import { Injectable } from '@nestjs/common';

@Injectable()
export class TextCleaningService {

    
  cleanText(rawText: string): string {
    if (!rawText || !rawText.trim()) {
      return '';
    }

    let cleanedText = rawText;

    // 1. Normalize Windows and old Mac line endings
    cleanedText = cleanedText.replace(/\r\n?/g, '\n');

    // 2. Replace non-breaking spaces with normal spaces
    cleanedText = cleanedText.replace(/\u00A0/g, ' ');

    // 3. Remove null bytes and unwanted control characters
    // Preserve tabs and newlines
    cleanedText = cleanedText.replace(
      /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,
      '',
    );

    // 4. Remove zero-width spaces and BOM characters
    cleanedText = cleanedText.replace(/[\u200B\uFEFF]/g, '');

    // 5. Replace multiple spaces or tabs with a single space
    cleanedText = cleanedText.replace(/[ \t]+/g, ' ');

    // 6. Remove spaces at the beginning and end of each line
    cleanedText = cleanedText
      .split('\n')
      .map((line) => line.trim())
      .join('\n');

    // 7. Replace three or more consecutive newlines with two
    cleanedText = cleanedText.replace(/\n{3,}/g, '\n\n');

    // 8. Remove leading and trailing whitespace
    return cleanedText.trim();
  }
}
