import { OTHER_NAME } from "../languages";
import { LANGS } from "../languages/data";
import type { GroupBy, LangRow } from "../types";

export type ExportView = {
    name: string;
    groupBy: GroupBy;
    rows: LangRow[];
    offLangs: Set<string>;
    total: LangRow;
    otherRows: LangRow[];
    otherOpen: boolean;
};

export type ExportRow = LangRow & { children: LangRow[] };

export type Slice = { label: string; value: number; share: number; color: string };

export const columnName = (v: ExportView) => (v.groupBy === "language" ? "Language" : "Extension");

/** The checked rows, with "Other" carrying its children when it is expanded */
export function tableRows(v: ExportView): ExportRow[] {
    return v.rows
        .filter((r) => !v.offLangs.has(r.lang))
        .map((r) => ({ ...r, children: r.lang === OTHER_NAME && v.otherOpen ? v.otherRows : [] }));
}

const PALETTE = ["#4e79a7", "#f28e2b", "#e15759", "#76b7b2", "#59a14f", "#edc948", "#b07aa1", "#ff9da7", "#9c755f"];

function baseColor(row: LangRow) {
    for (const key of [row.lang, row.iconLang]) {
        const k = String(key ?? "").toLowerCase();
        const ext = k.replace(/^\./, "");
        const lang = LANGS.find((l) => l.name.toLowerCase() === k) ?? LANGS.find((l) => l.exts.includes(ext));
        if (lang) return lang.color;
    }
    let hash = 0;
    for (const c of row.lang) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
    return PALETTE[hash % PALETTE.length];
}

/** positive amounts mix toward white, negative toward black */
function shade(hex: string, amount: number) {
    const target = amount > 0 ? 255 : 0;
    const channels = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16);
        return Math.round(c + (target - c) * Math.abs(amount))
            .toString(16)
            .padStart(2, "0");
    });
    return `#${channels.join("")}`;
}

/** Chart data, based on code lines. An expanded "Other" is replaced by its children. */
export function chartSlices(v: ExportView): Slice[] {
    const rows = tableRows(v)
        .flatMap((r) => (r.children.length ? r.children : [r]))
        .filter((r) => r.code > 0)
        .sort((a, b) => b.code - a.code);
    const sum = rows.reduce((n, r) => n + r.code, 0);

    // keep repeated colors apart, e.g. ".ts" and ".tsx"
    const used = new Map<string, number>();
    const steps = [0, 0.4, -0.35, 0.65, -0.6, 0.2, -0.18];

    return rows.map((r) => {
        const base = baseColor(r)!;
        const n = used.get(base) ?? 0;
        used.set(base, n + 1);
        const step = steps[n % steps.length];
        return { label: r.lang, value: r.code, share: r.code / sum, color: step ? shade(base, step) : base };
    });
}
