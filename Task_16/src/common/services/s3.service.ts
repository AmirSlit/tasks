import { S3Client } from "@aws-sdk/client-s3";

export class s3Service {
  private _client: S3Client;
  constructor() {
    this._client = new S3Client();
  }
}
