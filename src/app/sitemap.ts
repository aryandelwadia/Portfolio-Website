import type { MetadataRoute } from "next";
import { siteConfig } from "@/constants/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteConfig.url,
      lastModified: new Date(),
      images: [
        `${siteConfig.url}/images/projects/FreshEats.png`,
        `${siteConfig.url}/images/projects/MediSync.png`,
      ],
    },
  ];
}
