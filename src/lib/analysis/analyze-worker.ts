import { filesFromArchive } from "../source/archive";
import type { RawFile } from "../types";
import { analyzeFiles } from "./index";

self.onmessage = (e: MessageEvent<ArrayBuffer | RawFile[]>) => {
    try {
        const files = e.data instanceof ArrayBuffer ? filesFromArchive(new Uint8Array(e.data)) : e.data;
        self.postMessage({ ok: true, stats: analyzeFiles(files) });
    } catch (err) {
        self.postMessage({
            ok: false,
            error: err instanceof Error ? err.message : "Could not analyze those files.",
        });
    }
};
