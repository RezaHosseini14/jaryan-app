export interface IEncryptedEnvelope {
  readonly v: number;
  readonly iv: string;
  readonly payload: string;
}
