import { open } from "node:fs/promises";

export async function syncDirectory(path: string): Promise<void> {
  const handle = await open(path, "r");
  try {
    await handle.sync();
  } catch (error) {
    // Windows rejects fsync on read-only directory handles. File syncs remain mandatory.
    if (process.platform !== "win32" || (error as NodeJS.ErrnoException)?.code !== "EPERM") {
      throw error;
    }
  } finally {
    await handle.close();
  }
}
