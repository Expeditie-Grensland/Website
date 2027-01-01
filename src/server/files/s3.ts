import { openAsBlob } from "node:fs";
import mime from "mime";
import { S3mini } from "s3mini";
import { getS3Config } from "../helpers/config.js";

let client: S3mini;

const getClient = () => {
  if (!client) {
    const s3Config = getS3Config();

    client = new S3mini({
      endpoint: `${s3Config.endpoint.replace(/\/+$/, "")}/${s3Config.bucket}`,
      region: s3Config.region,
      accessKeyId: s3Config.accessKeyId,
      secretAccessKey: s3Config.accessSecret,
    });
  }

  return client;
};

export const getS3Files = async () => {
  const objects = await getClient().listObjects("/", "", undefined, {
    delimiter: "/",
  });

  return (
    objects
      ?.filter(
        (obj) =>
          obj.ETag === "" && obj.Key.endsWith("/") && obj.Key.includes(".")
      )
      .map((obj) => obj.Key.slice(0, -1))
      .sort() || []
  );
};

export const uploadS3File = async (fileName: string, key: string) => {
  const type = mime.getType(fileName) || "application/octet-stream";
  const blob = await openAsBlob(fileName, { type });

  await getClient().putAnyObject(key, blob, type);
};

export const deleteS3Prefix = async (prefix: string) => {
  const s3 = getClient();
  let token: string | undefined;

  do {
    const response = await s3.listObjectsPaged("/", prefix, 100, token);
    if (!response) break;

    await Promise.all(
      response.objects?.map(({ Key }) => s3.deleteObject(Key)) || []
    );

    token = response.nextContinuationToken;
  } while (token);
};
