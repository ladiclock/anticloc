import type { ExportView } from "./data";
import { downloadBlob, svgToPng } from "./download";
import { chartSvg, tableSvg, type ChartKind } from "./svg";
import { toCsv, toJson, toMarkdown } from "./text";
import { readTheme } from "./theme";

export type { ChartKind, ExportView };
export type TableFormat = "png" | "svg" | "csv" | "json" | "md";
export type ImageFormat = "png" | "svg";

const fileName = (v: ExportView, kind: string, ext: string) =>
    `${v.name.replace(/[^\p{L}\p{N}._-]+/gu, "-")}-${v.groupBy}-${kind}.${ext}`;

async function saveImage(svg: string, format: ImageFormat, filename: string) {
    const blob = format === "png" ? await svgToPng(svg) : new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    downloadBlob(blob, filename);
}

export async function exportTable(v: ExportView, format: TableFormat) {
    const filename = fileName(v, "table", format);
    if (format === "png" || format === "svg") return saveImage(tableSvg(v, readTheme()), format, filename);

    const [content, type] = {
        // the BOM makes Excel read the file as UTF-8
        csv: ["﻿" + toCsv(v), "text/csv"],
        json: [toJson(v), "application/json"],
        md: [toMarkdown(v), "text/markdown"],
    }[format];
    downloadBlob(new Blob([content], { type: `${type};charset=utf-8` }), filename);
}

export async function exportChart(v: ExportView, kind: ChartKind, format: ImageFormat) {
    await saveImage(chartSvg(kind, v, readTheme()), format, fileName(v, kind, format));
}
