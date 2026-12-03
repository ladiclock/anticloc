import { ThemeProvider } from "@/components/theme-provider";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const mono = JetBrains_Mono({
    variable: "--mono",
    subsets: ["latin"],
    fallback: [
        "ui-monospace",
        "SFMono-Regular",
        "Menlo",
        "Monaco",
        "Consolas",
        "Liberation Mono",
        "Courier New",
        "monospace",
    ],
});

export const metadata: Metadata = {
    title: "Anticloc",
    description:
        "Analyze code, comments, and blank lines across public Git repositories, local archives, and folders. All code analysis runs client-side in your browser.",
    keywords: ["line counter", "cloc", "code metrics", "repository analyzer", "git stats"],
    manifest: "/manifest.json",
    icons: {
        icon: [
            { rel: "icon", type: "image/png", sizes: "192x192", url: "/images/icon-192x192.png" },
            { rel: "icon", type: "image/png", sizes: "512x512", url: "/images/icon-512x512.png" },
        ],
        apple: [{ url: "/images/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
};

const themeScript = `try{var t=localStorage.getItem("theme");var d=t==="dark"||((t===null||t==="auto")&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={`${mono.variable} h-full antialiased`} suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
            </head>
            <body>
                <ThemeProvider>{children}</ThemeProvider>
                <Analytics />
            </body>
        </html>
    );
}
