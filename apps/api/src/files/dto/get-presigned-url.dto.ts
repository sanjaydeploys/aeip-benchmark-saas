export class GetPresignedUrlDto {
  readonly key: string;
  readonly operation: 'get' | 'put';
  readonly expiresIn?: number;
}
