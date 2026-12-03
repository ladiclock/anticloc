export type Theme = Record<"panel" | "ink" | "soft" | "line" | "code" | "comment" | "blank", string>;

/** Reads the colors of the active (light or dark) theme as hex, so exports match the screen */
export function readTheme(): Theme {
    const probe = document.createElement("span");
    document.body.appendChild(probe);
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;

    const read = (className: string, prop: "color" | "backgroundColor") => {
        probe.className = className;
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = getComputedStyle(probe)[prop];
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
        return `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
    };

    const theme: Theme = {
        panel: read("bg-panel", "backgroundColor"),
        ink: read("text-ink", "color"),
        soft: read("text-soft", "color"),
        line: read("bg-line", "backgroundColor"),
        code: read("bg-code", "backgroundColor"),
        comment: read("bg-comment", "backgroundColor"),
        blank: read("bg-blank", "backgroundColor"),
    };
    probe.remove();
    return theme;
}
