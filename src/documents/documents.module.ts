import { Module } from '@nestjs/common';

import { DocumentsController } from './documents.controller';

import { DocumentsService } from './documents.service';

import { DocumentsRepository } from './documents.repository';

import { PrismaModule } from '../prisma/prisma.module';

import { CloudinaryModule } from '../cloudinary/cloudinary.module';
import { PdfProcessingModule } from '../pdf-processing/pdf-processing.module';

@Module({

  imports: [

    PrismaModule,

    CloudinaryModule,
       PdfProcessingModule,

  ],

  controllers: [

    DocumentsController,

  ],

  providers: [

    DocumentsService,

    DocumentsRepository,

  ],

})

export class DocumentsModule {}