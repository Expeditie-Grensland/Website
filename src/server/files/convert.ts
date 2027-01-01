import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runInBatches } from "s3mini";
import { getFilesInDirHash } from "./hash.js";
import { uploadS3File } from "./s3.js";

const UPLOAD_CONCURRENCY = 10;

export type Converter<Input extends string | Buffer> = {
  extension: string;
  convert: (input: Input, outputDir: string) => Promise<void>;
};

export type ConvertOutput = {
  dir: string;
  files: string[];
};

export const getConvertOutput = async (dir: string) => ({
  dir,
  files: (await readdir(dir, { withFileTypes: true }))
    .filter((dirent) => dirent.isFile())
    .map((dirent) => dirent.name)
    .toSorted(),
});

export const convertFile = async <Input extends string | Buffer>(
  input: Input,
  converter: Converter<Input>
): Promise<ConvertOutput> => {
  let dir: string | undefined;
  try {
    dir = await mkdtemp(join(tmpdir(), "expeditiegrensland-"));
    await converter.convert(input, dir);
    return await getConvertOutput(dir);
  } catch (e) {
    if (dir) await tryToDelete(dir);
    throw e;
  }
};

export const determinePrefix = async (
  name: string,
  { dir, files }: ConvertOutput,
  extension: string
) =>
  `${name}.${(await getFilesInDirHash(dir, files))
    .digest("hex")
    .slice(0, 10)}.${extension}`;

export const tryToDelete = async (dir: string) => {
  try {
    await rm(dir, { recursive: true, force: true });
  } catch (_e) {}
};

export const uploadFiles = async (
  prefix: string,
  convOutput: ConvertOutput,
  onEachFile?: (file: string) => void
) => {
  const results = await runInBatches(
    convOutput.files.map((file) => async () => {
      await uploadS3File(join(convOutput.dir, file), `${prefix}/${file}`);
      onEachFile?.(file);
    }),
    UPLOAD_CONCURRENCY
  );

  const errors = results
    .filter(
      (result): result is PromiseRejectedResult => result.status === "rejected"
    )
    .map((result) => result.reason);

  if (errors.length === 1) throw errors[0];
  if (errors.length > 1)
    throw new AggregateError(errors, `${errors.length} uploads mislukt`);
};

export const convertAndUploadFile = async <Input extends string | Buffer>(
  name: string,
  input: Input,
  converter: Converter<Input>
) => {
  const convOutput = await convertFile(input, converter);
  try {
    const prefix = await determinePrefix(name, convOutput, converter.extension);
    await uploadFiles(prefix, convOutput);
    return prefix;
  } finally {
    await tryToDelete(convOutput.dir);
  }
};
