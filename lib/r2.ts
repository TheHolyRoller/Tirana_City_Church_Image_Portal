import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name}`);
  }
  return value;
}

function r2Client() {
  return new S3Client({
    region: "auto",
    endpoint: `https://${requiredEnv("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: requiredEnv("R2_ACCESS_KEY_ID"),
      secretAccessKey: requiredEnv("R2_SECRET_ACCESS_KEY"),
    },
  });
}

function bucketName() {
  return requiredEnv("R2_BUCKET_NAME");
}

function metadataValue(metadata: Record<string, string> | undefined, key: string) {
  if (!metadata) {
    return undefined;
  }
  return metadata[key] ?? metadata[key.toLowerCase()];
}

function isMissingObject(error: unknown) {
  if (!error || typeof error !== "object") {
    return false;
  }
  const name = "name" in error ? String(error.name) : "";
  const status =
    "$metadata" in error && error.$metadata && typeof error.$metadata === "object" && "httpStatusCode" in error.$metadata
      ? Number(error.$metadata.httpStatusCode)
      : 0;
  return name === "NoSuchKey" || name === "NotFound" || status === 404;
}

export function getImagesBucket() {
  return {
    async list(options: { prefix?: string; limit?: number; include?: string[] }) {
      const listed = await r2Client().send(
        new ListObjectsV2Command({
          Bucket: bucketName(),
          Prefix: options.prefix,
          MaxKeys: options.limit,
        }),
      );

      const objects = [];
      for (const item of listed.Contents ?? []) {
        if (!item.Key) {
          continue;
        }
        const head = await r2Client().send(
          new HeadObjectCommand({
            Bucket: bucketName(),
            Key: item.Key,
          }),
        );
        objects.push({
          key: item.Key,
          size: item.Size ?? 0,
          uploaded: item.LastModified ?? new Date(),
          httpMetadata: {
            contentType: head.ContentType,
          },
          customMetadata: {
            expiresAt: metadataValue(head.Metadata, "expiresAt"),
            uploadedBy: metadataValue(head.Metadata, "uploadedBy"),
          },
        });
      }

      return { objects };
    },

    async get(key: string) {
      try {
        const object = await r2Client().send(
          new GetObjectCommand({
            Bucket: bucketName(),
            Key: key,
          }),
        );
        return {
          body: object.Body ? object.Body.transformToWebStream() : null,
          httpEtag: object.ETag ?? "",
          customMetadata: {
            expiresAt: metadataValue(object.Metadata, "expiresAt"),
            uploadedBy: metadataValue(object.Metadata, "uploadedBy"),
          },
          writeHttpMetadata(headers: Headers) {
            if (object.ContentType) {
              headers.set("content-type", object.ContentType);
            }
          },
        };
      } catch (error) {
        if (isMissingObject(error)) {
          return null;
        }
        throw error;
      }
    },

    async put(
      key: string,
      body: ArrayBuffer,
      options: {
        httpMetadata?: { contentType?: string };
        customMetadata?: Record<string, string>;
      },
    ) {
      await r2Client().send(
        new PutObjectCommand({
          Bucket: bucketName(),
          Key: key,
          Body: Buffer.from(body),
          ContentType: options.httpMetadata?.contentType,
          Metadata: options.customMetadata,
        }),
      );
    },

    async delete(key: string) {
      await r2Client().send(
        new DeleteObjectCommand({
          Bucket: bucketName(),
          Key: key,
        }),
      );
    },
  };
}
