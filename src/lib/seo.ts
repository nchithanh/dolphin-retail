import type { Metadata } from "next";

const SITE_NAME = "DOLPHIN RETAIL";

export function pageMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    openGraph: {
      title: `${title} · ${SITE_NAME}`,
      description,
      locale: "vi_VN",
      type: "website",
      siteName: SITE_NAME,
    },
  };
}
