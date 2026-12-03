import type { LangRow } from "../types";
import { chartSlices, columnName, tableRows, type ExportView, type Slice } from "./data";
import type { Theme } from "./theme";

export type ChartKind = "pie" | "bar-horizontal" | "bar-vertical";

const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const PAD = 32;
const TOP = 96;

const esc = (s: string) =>
    s
        // control characters are not allowed in XML
        .replace(/[\u0000-\u001f]/g, "")
        .replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const fmt = (n: number) => n.toLocaleString("en-US");
const pct = (share: number) => (share < 0.001 ? "<0.1%" : `${(share * 100).toFixed(1)}%`);
const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

type TextOptions = { size?: number; fill: string; weight?: number; anchor?: "start" | "middle" | "end"; mono?: boolean };

function text(x: number, y: number, value: string, o: TextOptions, extra = "") {
    return `<text x="${x}" y="${y}" font-family="${o.mono ? MONO : SANS}" font-size="${o.size ?? 13}" font-weight="${o.weight ?? 400}" text-anchor="${o.anchor ?? "start"}" fill="${o.fill}" ${extra}>${esc(value)}</text>`;
}

const rect = (x: number, y: number, w: number, h: number, fill: string, rx = 0) =>
    `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${h}" rx="${rx}" fill="${fill}"/>`;

function frame(width: number, height: number, v: ExportView, subtitle: string, theme: Theme, body: string) {
    return (
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
        rect(0, 0, width, height, theme.panel) +
        text(PAD, 44, clip(v.name, 50), { size: 22, weight: 700, fill: theme.ink }) +
        text(PAD, 68, subtitle, { fill: theme.soft }) +
        body +
        `</svg>`
    );
}

export function tableSvg(v: ExportView, theme: Theme) {
    const width = 920;
    const rowH = 36;
    const numberRight = [330, 420, 520, 610, 710];
    const barX = 738;
    const barW = width - PAD - barX;

    const lines: { label: string; row: LangRow; child?: boolean; bold?: boolean }[] = [
        ...tableRows(v).flatMap((r) => [
            { label: r.lang, row: r as LangRow },
            ...r.children.map((c) => ({ label: c.lang, row: c, child: true })),
        ]),
        { label: "Total", row: v.total, bold: true },
    ];

    const heads = ["Files", "Code", "Comments", "Blank", "Total"];
    let body =
        text(PAD, TOP + 22, columnName(v), { size: 12, weight: 600, fill: theme.soft }) +
        heads
            .map((h, i) => text(numberRight[i], TOP + 22, h, { size: 12, weight: 600, anchor: "end", fill: theme.soft }))
            .join("") +
        text(barX, TOP + 22, "Distribution", { size: 12, weight: 600, fill: theme.soft }) +
        rect(PAD, TOP + rowH - 1, width - PAD * 2, 1, theme.line);

    lines.forEach(({ label, row, child, bold }, i) => {
        const y = TOP + rowH * (i + 1);
        const base = y + 23;
        const size = child ? 12 : 13;

        body += text(PAD + (child ? 24 : 0), base, clip(label, child ? 22 : 25), {
            size,
            weight: bold ? 700 : child ? 400 : 500,
            fill: child ? theme.soft : theme.ink,
        });
        [row.files, row.code, row.comment, row.blank, row.total].forEach((n, c) => {
            body += text(numberRight[c], base, fmt(n), {
                size,
                mono: true,
                weight: bold ? 700 : 400,
                anchor: "end",
                fill: child ? theme.soft : theme.ink,
            });
        });

        if (row.total > 0) {
            const clipId = `bar${i}`;
            const code = (row.code / row.total) * barW;
            const comment = (row.comment / row.total) * barW;
            body +=
                `<clipPath id="${clipId}">${rect(barX, y + 14, barW, 8, "#000", 4)}</clipPath>` +
                `<g clip-path="url(#${clipId})">` +
                rect(barX, y + 14, code, 8, theme.code) +
                rect(barX + code, y + 14, comment, 8, theme.comment) +
                rect(barX + code + comment, y + 14, (row.blank / row.total) * barW, 8, theme.blank) +
                `</g>`;
        }
        body += rect(PAD, y + rowH - 1, width - PAD * 2, 1, theme.line);
    });

    const height = TOP + rowH * (lines.length + 1) + PAD;
    return frame(width, height, v, `Lines by ${v.groupBy}`, theme, body);
}

function pie(v: ExportView, slices: Slice[], theme: Theme, subtitle: string) {
    const width = 760;
    const r = 140;
    const rowH = 26;
    const legendH = slices.length * rowH;
    const height = TOP + Math.max(r * 2, legendH) + PAD;
    const cx = PAD + r;
    const cy = TOP + r;

    let angle = -Math.PI / 2;
    const point = (a: number) => `${(cx + r * Math.cos(a)).toFixed(3)} ${(cy + r * Math.sin(a)).toFixed(3)}`;

    let body = "";
    for (const s of slices) {
        const end = angle + s.share * Math.PI * 2;
        body +=
            slices.length === 1
                ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${s.color}"/>`
                : `<path d="M${cx} ${cy}L${point(angle)}A${r} ${r} 0 ${s.share > 0.5 ? 1 : 0} 1 ${point(end)}Z" fill="${s.color}"/>`;
        angle = end;
    }

    const x = PAD + r * 2 + 48;
    slices.forEach((s, i) => {
        const y = TOP + i * rowH;
        body +=
            `<circle cx="${x + 5}" cy="${y + 9}" r="5" fill="${s.color}"/>` +
            text(x + 20, y + 14, clip(s.label, 20), { weight: 600, fill: theme.ink }) +
            text(width - PAD - 64, y + 14, fmt(s.value), { mono: true, anchor: "end", fill: theme.soft }) +
            text(width - PAD, y + 14, pct(s.share), { mono: true, anchor: "end", fill: theme.ink });
    });

    return frame(width, height, v, subtitle, theme, body);
}

function horizontalBars(v: ExportView, slices: Slice[], theme: Theme, subtitle: string) {
    const width = 840;
    const rowH = 32;
    const x = 200;
    const maxW = width - x - PAD - 140;
    const max = slices[0].value;

    const body = slices
        .map((s, i) => {
            const y = TOP + i * rowH;
            const w = Math.max(2, (s.value / max) * maxW);
            return (
                text(x - 12, y + 20, clip(s.label, 20), { anchor: "end", weight: 500, fill: theme.ink }) +
                rect(x, y + 6, w, 20, s.color, Math.min(4, w / 2)) +
                text(x + w + 10, y + 20, `${fmt(s.value)}  (${pct(s.share)})`, { size: 12, mono: true, fill: theme.soft })
            );
        })
        .join("");

    return frame(width, TOP + slices.length * rowH + PAD, v, subtitle, theme, body);
}

function verticalBars(v: ExportView, slices: Slice[], theme: Theme, subtitle: string) {
    const slot = 76;
    const left = PAD + 48;
    const plotH = 320;
    const width = Math.max(640, left + slices.length * slot + PAD);
    const baseline = TOP + 24 + plotH;
    const max = slices[0].value;
    const startX = left + (width - left - PAD - slices.length * slot) / 2;

    let body = rect(left, baseline, width - left - PAD, 1, theme.line);

    slices.forEach((s, i) => {
        const x = startX + i * slot;
        const h = Math.max(2, (s.value / max) * plotH);
        const mid = x + slot / 2;
        body +=
            rect(x + 14, baseline - h, slot - 28, h, s.color, Math.min(4, h / 2)) +
            text(mid, baseline - h - 20, fmt(s.value), { size: 11, mono: true, anchor: "middle", fill: theme.ink }) +
            text(mid, baseline - h - 7, pct(s.share), { size: 10, mono: true, anchor: "middle", fill: theme.soft }) +
            text(mid, baseline + 18, clip(s.label, 16), { size: 12, anchor: "end", fill: theme.ink }, `transform="rotate(-40 ${mid} ${baseline + 18})"`);
    });

    return frame(width, baseline + 100 + PAD, v, subtitle, theme, body);
}

export function chartSvg(kind: ChartKind, v: ExportView, theme: Theme) {
    const slices = chartSlices(v);
    if (!slices.length) throw new Error("There are no code lines to chart.");
    const subtitle = `Code lines by ${v.groupBy}`;
    const draw = { pie, "bar-horizontal": horizontalBars, "bar-vertical": verticalBars }[kind];
    return draw(v, slices, theme, subtitle);
}
