import { MAX_FILE_BYTES } from "../constants";
import type { RawFile } from "../types";

type Item = { path: string; file: File };

const SKIP = new Set([".git", "node_modules"]);

async function walk(entry: FileSystemEntry, prefix = ""): Promise<Item[]> {
    const path = prefix + entry.name;

    if (entry.isFile) {
        const file = await new Promise<File>((res, rej) => (entry as FileSystemFileEntry).file(res, rej));
        return [{ path, file }];
    }

    if (prefix && SKIP.has(entry.name)) return [];

    const reader = (entry as FileSystemDirectoryEntry).createReader();
    const out: Item[] = [];

    for (;;) {
        const batch = await new Promise<FileSystemEntry[]>((res, rej) => reader.readEntries(res, rej));
        if (!batch.length) return out;
        for (const child of batch) out.push(...(await walk(child, `${path}/`)));
    }
}

export async function filesFromFolder(
    source: File[] | FileSystemDirectoryEntry
): Promise<{ name: string; files: RawFile[] }> {
    const items = Array.isArray(source)
        ? source.map((file) => ({ path: file.webkitRelativePath, file }))
        : await walk(source);

    const name = Array.isArray(source) ? (items[0]?.path.split("/")[0] ?? "folder") : source.name;
    const files: RawFile[] = [];

    for (const { path, file } of items) {
        const parts = path.split("/").slice(1);
        if (parts.slice(0, -1).some((p) => SKIP.has(p)) || file.size > MAX_FILE_BYTES) continue;
        files.push({ path: parts.join("/"), data: new Uint8Array(await file.arrayBuffer()) });
    }

    if (!files.length) throw new Error("No readable files in that folder.");
    return { name, files };
}
