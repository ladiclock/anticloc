"use client";

import { exportChart, exportTable, type ChartKind, type ExportView, type TableFormat } from "@/lib/export";
import Dropdown from "./dropdown";

const TABLE: { format: TableFormat; label: string }[] = [
    { format: "png", label: "PNG image" },
    { format: "svg", label: "SVG image" },
    { format: "csv", label: "CSV" },
    { format: "json", label: "JSON" },
    { format: "md", label: "Markdown" },
];

const CHARTS: { kind: ChartKind; label: string }[] = [
    { kind: "pie", label: "Pie" },
    { kind: "bar-horizontal", label: "Horizontal bars" },
    { kind: "bar-vertical", label: "Vertical bars" },
];

const heading = "text-soft px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider";
const item =
    "text-ink hover:bg-panel-subtle focus-visible:bg-panel-subtle cursor-pointer rounded-md text-xs font-medium outline-none transition-colors";

const run = (task: Promise<void>) => task.catch((e) => window.alert(e instanceof Error ? e.message : "Export failed."));

export default function ExportMenu({ view }: { view: ExportView }) {
    const empty = view.total.files === 0;

    const trigger = (
        <button
            type="button"
            disabled={empty}
            className="border-line bg-panel-subtle text-soft hover:text-ink flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
            <svg
                className="size-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            Export
        </button>
    );

    // a disabled button must not sit inside the dropdown, or its wrapper could still open the menu
    if (empty) return trigger;

    return (
        <Dropdown trigger={trigger}>
            <div className="border-line bg-panel rounded-xl border p-1 shadow-lg">
                <div className={heading}>Table</div>
                {TABLE.map((t) => (
                    <button
                        key={t.format}
                        type="button"
                        className={`${item} block w-full px-3 py-1.5 text-left`}
                        onClick={() => run(exportTable(view, t.format))}
                    >
                        {t.label}
                    </button>
                ))}

                <div className="bg-line my-1 h-px" />

                <div className={heading}>Charts</div>
                {CHARTS.map((c) => (
                    <div key={c.kind} className="flex items-center justify-between gap-2 py-0.5 pl-3">
                        <span className="text-ink text-xs font-medium">{c.label}</span>
                        <span className="flex">
                            {(["png", "svg"] as const).map((f) => (
                                <button
                                    key={f}
                                    type="button"
                                    aria-label={`${c.label} chart as ${f.toUpperCase()}`}
                                    className={`${item} px-2 py-1 uppercase`}
                                    onClick={() => run(exportChart(view, c.kind, f))}
                                >
                                    {f}
                                </button>
                            ))}
                        </span>
                    </div>
                ))}
            </div>
        </Dropdown>
    );
}
