import { columnName, tableRows, type ExportView } from "./data";
import type { LangRow } from "../types";

const values = (r: LangRow) => [r.files, r.code, r.comment, r.blank, r.total];
const HEADERS = ["Files", "Code", "Comments", "Blank", "Total"];

function csvCell(value: string | number) {
    let s = String(value);
    if (typeof value === "string" && /^[=+\-@]/.test(s)) s = `'${s}`; // stop spreadsheet formulas
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(v: ExportView) {
    const rows = tableRows(v);
    const nested = rows.some((r) => r.children.length);
    const line = (label: string, parent: string, r: LangRow) =>
        [label, ...(nested ? [parent] : []), ...values(r)].map(csvCell).join(",");

    return [
        [columnName(v), ...(nested ? ["Parent"] : []), ...HEADERS].join(","),
        ...rows.flatMap((r) => [line(r.lang, "", r), ...r.children.map((c) => line(c.lang, r.lang, c))]),
        line("Total", "", v.total),
    ].join("\r\n");
}

export function toJson(v: ExportView) {
    const pick = (r: LangRow) => ({
        files: r.files,
        code: r.code,
        comments: r.comment,
        blank: r.blank,
        total: r.total,
    });

    return JSON.stringify(
        {
            name: v.name,
            groupBy: v.groupBy,
            rows: tableRows(v).map((r) => ({
                name: r.lang,
                ...pick(r),
                ...(r.children.length && { children: r.children.map((c) => ({ name: c.lang, ...pick(c) })) }),
            })),
            total: pick(v.total),
        },
        null,
        2
    );
}

export function toMarkdown(v: ExportView) {
    const line = (label: string, r: LangRow) =>
        `| ${label} | ${values(r)
            .map((n) => n.toLocaleString("en-US"))
            .join(" | ")} |`;
    const safe = (s: string) => s.replace(/[\\|*_`<>[\]]/g, "\\$&");

    return [
        `## ${safe(v.name)}`,
        "",
        `| ${columnName(v)} | ${HEADERS.join(" | ")} |`,
        `| :-- |${" --: |".repeat(HEADERS.length)}`,
        ...tableRows(v).flatMap((r) => [
            line(safe(r.lang), r),
            ...r.children.map((c) => line(`↳ ${safe(c.lang)}`, c)),
        ]),
        line("**Total**", v.total),
        "",
    ].join("\n");
}
