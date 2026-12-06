import fs from "node:fs";
import path from "node:path";

export const hasPublicFile = (publicPath: string) =>
  Boolean(publicPath) && fs.existsSync(path.join(process.cwd(), "public", publicPath));
