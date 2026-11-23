import {

  Controller,

  Delete,

  Get,

  Param,

  Post,

  Req,

  UploadedFile,

  UseGuards,

  UseInterceptors,

} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';

import { memoryStorage } from 'multer';

import { DocumentsService } from './documents.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('documents')

export class DocumentsController {

  constructor(

    private readonly documentsService: DocumentsService,

  ) {}

  @UseGuards(JwtAuthGuard)

  @Post('upload')

  @UseInterceptors(

    FileInterceptor('file', {

      storage: memoryStorage(),

      limits: {

        fileSize: 10 * 1024 * 1024,

      },

    }),

  )

  upload(

    @UploadedFile() file: Express.Multer.File,

    @Req() req: any,

  ) {

    return this.documentsService.upload(

      file,

      req.user.userId,

    );

  }

  @UseGuards(JwtAuthGuard)

  @Get()

  getDocuments(@Req() req: any) {

    return this.documentsService.getDocuments(

      req.user.userId,

    );

  }

  @UseGuards(JwtAuthGuard)

  @Get(':id')

  getDocument(

    @Param('id') id: string,

    @Req() req: any,

  ) {

    return this.documentsService.getDocument(

      id,

      req.user.userId,

    );

  }

  @UseGuards(JwtAuthGuard)

  @Delete(':id')

  deleteDocument(

    @Param('id') id: string,

    @Req() req: any,

  ) {

    return this.documentsService.deleteDocument(

      id,

      req.user.userId,

    );

  }

}