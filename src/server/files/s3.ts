import { openAsBlob } from "node:fs";
import { extname } from "node:path";
import { S3mini } from "s3mini";
import { getS3Config } from "../helpers/config.js";

const mimeTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".mpd": "application/dash+xml",
  ".m3u8": "application/vnd.apple.mpegurl",
  ".m4s": "video/iso.segment",
};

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
  const type =
    mimeTypes[extname(fileName).toLowerCase()] || "application/octet-stream";
  const blob = await openAsBlob(fileName, { type });

  await getClient().putAnyObject(key, blob, type);
};

export const deleteS3Prefix = async (prefix: string) => {
  const s3 = getClient();
  const normalizedPrefix = `${prefix.replace(/\/+$/, "")}/`;
  const objects = await s3.listObjects("/", normalizedPrefix);
  if (!objects?.length) return;

  const results = await s3.deleteObjects(objects.map(({ Key }) => Key));
  if (results.some((deleted) => !deleted)) {
    throw new Error(`Niet alle bestanden onder "${prefix}" zijn verwijderd`);
  }
};
