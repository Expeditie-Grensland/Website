import { createHash, type Hash } from "node:crypto";
import { createReadStream } from "node:fs";
import { join } from "node:path";

const newHash = () => createHash("md5");

const getFileHash = async (fileName: string, inHash?: Hash) => {
  const hash = inHash || newHash();

  for await (const chunk of createReadStream(fileName)) {
    hash.update(chunk);
  }

  return hash;
};

export const getFilesInDirHash = async (
  dir: string,
  files: string[],
  inHash?: Hash
) => {
  const hash = inHash || newHash();

  for (const file of files) {
    hash.update(file);
    await getFileHash(join(dir, file), hash);
  }

  return hash;
};
