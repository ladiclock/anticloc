import { filesFromFolder } from "../source/folder";
import type { FileStat } from "../types";
import { runWorker } from "./run-worker";

export async function analyzeFolder(
    source: File[] | FileSystemDirectoryEntry
): Promise<{ name: string; stats: FileStat[] }> {
    const { name, files } = await filesFromFolder(source);
    return { name, stats: await runWorker(files) };
}
