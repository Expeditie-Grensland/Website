import { type StdioOptions, spawn } from "node:child_process";

type ArgList = (string | undefined | false | ArgList)[];

type RunProcessOptions = {
  cwd?: string;
  stdin?: string;
};

const flattenArgList = (argList: ArgList): string[] =>
  argList.flatMap((arg) =>
    Array.isArray(arg)
      ? flattenArgList(arg)
      : arg === undefined || arg === false
        ? []
        : arg
  );

export const runProcess = async (
  command: string,
  args: ArgList,
  options?: RunProcessOptions
) =>
  new Promise<void>((resolve, reject) => {
    const flatArgs = flattenArgList(args);

    console.info(`Running process: '${command} ${flatArgs.join(" ")}'\n`);

    const stdio: StdioOptions = [
      options?.stdin !== undefined ? "pipe" : "ignore",
      global.cliMode ? "inherit" : "ignore",
      global.cliMode ? "inherit" : "ignore",
    ];

    const cmd = spawn(command, flatArgs, {
      stdio,
      cwd: options?.cwd,
    });

    cmd.on("error", (err) => reject(err));

    if (options?.stdin !== undefined) {
      cmd.stdin?.on("error", (err: NodeJS.ErrnoException) => {
        if (err.code !== "EPIPE") reject(err);
      });
      cmd.on("spawn", () => {
        cmd.stdin?.end(options.stdin);
      });
    }

    cmd.on("exit", (code, signal) => {
      if (code) {
        reject(new Error(`Process ended unsuccessfully (exit code ${code})`));
        return;
      }
      if (signal) {
        reject(new Error(`Process ended unsuccessfully (signal ${signal})`));
        return;
      }

      resolve();
    });
  });
