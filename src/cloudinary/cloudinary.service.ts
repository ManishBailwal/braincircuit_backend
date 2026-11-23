import {

  Injectable,

  InternalServerErrorException,

} from '@nestjs/common';

import {

  v2 as cloudinary,

  UploadApiResponse,

} from 'cloudinary';

import 'multer';

@Injectable()

export class CloudinaryService {

  constructor() {

    cloudinary.config({

      cloud_name:
        process.env.CLOUDINARY_CLOUD_NAME,

      api_key:
        process.env.CLOUDINARY_API_KEY,

      api_secret:
        process.env.CLOUDINARY_API_SECRET,

    });

  }

  async uploadFile(

    file: Express.Multer.File,

  ) {

    try {

      const result =

        await new Promise<UploadApiResponse>(

          (resolve, reject) => {

            const uploadStream =

              cloudinary.uploader.upload_stream(

                {

                  resource_type: 'raw',

                  folder: 'braincircuit/documents',

                },

                (error, result) => {

                  if (error) {

                    reject(error);

                    return;

                  }

                  resolve(result!);

                },

              );

            uploadStream.end(file.buffer);

          },

        );

      return result;

    } catch (error) {

      throw new InternalServerErrorException(

        'Failed to upload file',

      );

    }

  }

  async deleteFile(publicId: string) {

    try {

      return await cloudinary.uploader.destroy(

        publicId,

        {

          resource_type: 'raw',

        },

      );

    } catch (error) {

      throw new InternalServerErrorException(

        'Failed to delete file',

      );

    }

  }

}