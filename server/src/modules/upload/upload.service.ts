import { Injectable } from '@nestjs/common';

@Injectable()
export class UploadService {
  /**
   * 上传文件到 COS（MVP 阶段先返回本地路径）
   */
  async uploadFile(file: Express.Multer.File) {
    // TODO: 接入腾讯云 COS
    // MVP 阶段返回本地路径
    return {
      url: `/uploads/${file.filename}`,
      filename: file.filename,
      size: file.size,
      mimetype: file.mimetype,
    };
  }

  /**
   * 批量上传
   */
  async uploadFiles(files: Express.Multer.File[]) {
    return Promise.all(files.map((file) => this.uploadFile(file)));
  }
}
