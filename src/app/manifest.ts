import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "DE Launchpad",
    short_name: "DE Launchpad",
    description: "A practical launchpad for your data engineering career.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0f172a",
    theme_color: "#0f172a",
    icons: [
      {
        src: "/images/de-launchpad-thumbnail.png",
        sizes: "any",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
