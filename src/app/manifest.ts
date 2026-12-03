import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "Anticloc",
        short_name: "Anticloc",
        description:
            "Analyze lines of code, comments, and blank space across any public Git repository or local zip archive.",
        start_url: "/",
        display: "standalone",
        background_color: "#f5f7f9",
        theme_color: "#f5f7f9",
        icons: [
            {
                src: "/images/icon-192x192.png",
                sizes: "192x192",
                type: "image/png",
                purpose: "maskable",
            },
            {
                src: "/images/icon-512x512.png",
                sizes: "512x512",
                type: "image/png",
                purpose: "maskable",
            },
        ],
    };
}
