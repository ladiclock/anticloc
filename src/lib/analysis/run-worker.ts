import type { FileStat, RawFile } from "../types";

export function runWorker(input: ArrayBuffer | RawFile[]): Promise<FileStat[]> {
    return new Promise((resolve, reject) => {
        const worker = new Worker(new URL("./analyze-worker.ts", import.meta.url));
        worker.onmessage = (e: MessageEvent<{ ok: boolean; stats?: FileStat[]; error?: string }>) => {
            worker.terminate();
            if (e.data.ok) resolve(e.data.stats!);
            else reject(new Error(e.data.error));
        };
        worker.onerror = () => {
            worker.terminate();
            reject(new Error("Failed to analyze the files."));
        };
        const transfer = input instanceof ArrayBuffer ? [input] : input.map((f) => f.data.buffer as ArrayBuffer);
        worker.postMessage(input, transfer);
    });
}
