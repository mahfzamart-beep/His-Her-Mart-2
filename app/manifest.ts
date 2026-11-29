import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Mellow & Co.",
    short_name: "Mellow & Co.",
    description: "Thoughtfully made bottled coffee, matcha and desserts delivered in selected areas of Sylhet City.",
    start_url: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    background_color: "#f7f5ef",
    theme_color: "#56634f",
    categories: ["food", "food-and-drink"],
    icons: [
      { src: "/mellow-co-app-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }
    ]
  };
}
