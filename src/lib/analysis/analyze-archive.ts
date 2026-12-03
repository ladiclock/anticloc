import type { FileStat } from "../types";
import { runWorker } from "./run-worker";

export async function analyzeArchive(file: File): Promise<FileStat[]> {
    return runWorker(await file.arrayBuffer());
}
