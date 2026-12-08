import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bazed in Abuja",
    short_name: "Bazed",
    description:
      "Baze University campus super-app for gate passes, shuttles, dining, the student market, and exam attendance.",
    start_url: "/",
    display: "standalone",
    background_color: "#071318",
    theme_color: "#071318",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
