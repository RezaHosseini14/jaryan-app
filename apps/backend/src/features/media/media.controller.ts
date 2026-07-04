import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';

import { MAX_IMAGE_UPLOAD_SIZE_BYTES, PERMISSIONS } from '@jaryan/shared';

import { MediaService } from './media.service';
import {
  CurrentUser,
  RequirePermissions,
} from '@/shared/decorators/auth.decorators';
import { Public } from '@/shared/decorators/public.decorator';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermissions(PERMISSIONS.MEDIA_UPLOAD)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMAGE_UPLOAD_SIZE_BYTES },
    }),
  )
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const data = await this.mediaService.uploadImage(file, user.id);

    return {
      message: 'Media uploaded',
      data,
    };
  }

  @Get(':id/content')
  @Public()
  async getContent(
    @Param('id', ParseUUIDPipe) id: string,
    @Res() response: Response,
  ): Promise<void> {
    const content = await this.mediaService.getContent(id);

    response.setHeader('Content-Type', content.mimeType);
    response.setHeader('Content-Length', content.size);
    response.setHeader('Cache-Control', 'public, max-age=86400');
    response.setHeader(
      'Content-Disposition',
      `inline; filename="${encodeURIComponent(content.originalName)}"`,
    );

    content.stream.pipe(response);
  }
}
