import { OTHER_NAME } from "@/lib/languages";
import { LANGS } from "@/lib/languages/data";
import { summarize } from "@/lib/summary";
import type { FileStat } from "@/lib/types";
import { useMemo } from "react";

const MAX_LANGS = 6;
const MIN_SHARE = 0.001;
const OTHER_COLOR = "#d0d7de";

const COLORS = new Map(LANGS.map((l) => [l.name, l.color]));

const label = (share: number) => (share < 0.001 ? "<0.1%" : `${(share * 100).toFixed(1)}%`);

export default function LanguageBar({ files, counted }: { files: FileStat[]; counted: Set<string> }) {
    const segments = useMemo(() => {
        const { rows } = summarize(
            files.filter((f) => counted.has(f.path)),
            "language"
        );
        const sum = rows.reduce((n, r) => n + r.code, 0);
        if (!sum) return [];

        const main = rows
            .filter((r) => r.lang !== OTHER_NAME && r.code > 0 && r.code / sum >= MIN_SHARE)
            .sort((a, b) => b.code - a.code)
            .slice(0, MAX_LANGS);

        const list = main.map((r) => ({ name: r.lang, share: r.code / sum, color: COLORS.get(r.lang) ?? OTHER_COLOR }));

        const rest = sum - main.reduce((n, r) => n + r.code, 0);
        if (rest > 0) list.push({ name: "Other", share: rest / sum, color: OTHER_COLOR });

        return list;
    }, [files, counted]);

    if (!segments.length) return null;

    return (
        <div className="mt-4">
            <div className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
                {segments.map((s) => (
                    <div
                        key={s.name}
                        className="min-w-0.75 basis-0"
                        style={{ flexGrow: s.share, backgroundColor: s.color }}
                        title={`${s.name} ${label(s.share)}`}
                    />
                ))}
            </div>

            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
                {segments.map((s) => (
                    <li key={s.name} className="flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                        <span className="text-ink font-semibold">{s.name}</span>
                        <span className="text-soft">{label(s.share)}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
