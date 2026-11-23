import { Injectable } from '@nestjs/common';

import {

  DocumentStatus,

} from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()

export class DocumentsRepository {

  constructor(

    private readonly prisma: PrismaService,

  ) {}

  async createDocument(data: {

    fileName: string;

    originalName: string;

    filePath: string;

    mimeType: string;

    fileSize: number;

    userId: string;

  }) {

    return this.prisma.document.create({

      data,

    });

  }

  async createChunks(
  data: {
    chunkIndex: number;
    content: string;
    tokenCount: number;
    documentId: string;
  }[],
) {
  return this.prisma.chunk.createMany({
    data,
  });
}

  async findDocumentsByUserId(userId: string) {

    return this.prisma.document.findMany({

      where: {

        userId,

      },

      orderBy: {

        createdAt: 'desc',

      },

    });

  }

  async findDocumentByIdAndUserId(

    id: string,

    userId: string,

  ) {

    return this.prisma.document.findFirst({

      where: {

        id,

        userId,

      },

    });

  }

  async updateDocument(

    id: string,

    data: {

      status?: DocumentStatus;

      metadata?: any;

      processedAt?: Date;

    },

  ) {

    return this.prisma.document.update({

      where: {

        id,

      },

      data,

    });

  }

  async deleteDocument(id: string) {

    return this.prisma.document.delete({

      where: {

        id,

      },

    });

  }

}