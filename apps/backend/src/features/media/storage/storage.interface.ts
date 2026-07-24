import type { Readable } from 'stream';

export interface IStoragePutInput {
  readonly key: string;
  readonly buffer: Buffer;
  readonly mimeType: string;
  readonly size: number;
}

export interface IStorageGetRange {
  readonly start: number;
  readonly end: number;
}

export interface IStorageGetResult {
  readonly stream: Readable;
  readonly size: number;
  readonly mimeType: string;
}

export interface IStorageProvider {
  ensureBucket(): Promise<void>;
  putObject(input: IStoragePutInput): Promise<void>;
  getObject(key: string, range?: IStorageGetRange): Promise<IStorageGetResult>;
  deleteObject(key: string): Promise<void>;
}

export const STORAGE_PROVIDER = Symbol('STORAGE_PROVIDER');
