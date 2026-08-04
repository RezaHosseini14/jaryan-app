import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  Res,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import type { Request, Response } from 'express';

import {
  MAX_MEDIA_UPLOAD_FILE_COUNT,
  MAX_MEDIA_UPLOAD_SIZE_BYTES,
  type IMediaUploadBatchData,
} from '@jaryan/shared';

import { MediaService } from './media.service';
import {
  collectUploadedFiles,
  normalizeSubmittedOriginalNames,
} from './media-upload.utils';
import { CheckAbility } from '@/shared/decorators/check-ability.decorator';
import { CurrentUser } from '@/shared/decorators/auth.decorators';
import { Public } from '@/shared/decorators/public.decorator';
import { SkipEncryption } from '@/shared/decorators/skip-encryption.decorator';
import type { IAuthenticatedUser } from '@/shared/types/auth.types';

@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @HttpCode(HttpStatus.CREATED)
  @CheckAbility({ action: 'upload', subject: 'Media' })
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'file', maxCount: 1 },
        { name: 'files', maxCount: MAX_MEDIA_UPLOAD_FILE_COUNT },
      ],
      {
        limits: { fileSize: MAX_MEDIA_UPLOAD_SIZE_BYTES },
      },
    ),
  )
  async upload(
    @UploadedFiles()
    uploadedFiles: {
      readonly file?: Express.Multer.File[];
      readonly files?: Express.Multer.File[];
    },
    @Body('originalName') originalName: string | undefined,
    @Body('originalNames') originalNames: string | string[] | undefined,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    const files = collectUploadedFiles(uploadedFiles);
    let submittedOriginalNames = [...normalizeSubmittedOriginalNames(originalNames)];

    if (submittedOriginalNames.length === 0) {
      submittedOriginalNames = [...normalizeSubmittedOriginalNames(originalName)];
    }

    const data: IMediaUploadBatchData = await this.mediaService.uploadMediaFiles(
      files,
      user.id,
      submittedOriginalNames,
    );

    return {
      message: files.length === 1 ? 'Media uploaded' : 'Media files uploaded',
      data,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @CheckAbility({ action: 'delete', subject: 'Media' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: IAuthenticatedUser,
  ) {
    await this.mediaService.deleteMedia(id, user);

    return {
      message: 'Media deleted',
      data: null,
    };
  }

  @Get(':id/content')
  @Public()
  @SkipEncryption()
  async getContent(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<void> {
    const rangeHeader = request.headers.range;
    const rangeValue = Array.isArray(rangeHeader) ? rangeHeader[0] : rangeHeader;

    await this.mediaService.streamContent(id, rangeValue, response);
  }
}
