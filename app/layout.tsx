import type { Metadata } from "next";
import "./globals.css";

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://nmu-bsn-gpa-studio.personal-hanyg.chatgpt.site";
const siteUrl = rawSiteUrl.endsWith("/") ? rawSiteUrl : `${rawSiteUrl}/`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "NMU BS Nursing GPA Studio",
  title: "NMU BS Nursing GPA Studio by Eagle Soft",
  description:
    "A mobile friendly GPA, CGPA, first 50 aggregate, and final exam marks planner for BS Nursing students, designed by Eagle Soft.",
  creator: "Eagle Soft",
  publisher: "Eagle Soft",
  icons: {
    icon: [{ url: "favicon.png", type: "image/png" }],
    apple: [{ url: "apple-touch-icon.png", type: "image/png" }],
  },
  openGraph: {
    title: "NMU BS Nursing GPA Studio by Eagle Soft",
    description:
      "Estimate GPA, CGPA, first 50 aggregate, and required final exam marks for BS Nursing.",
    type: "website",
    images: [
      {
        url: "og.png",
        width: 1792,
        height: 1024,
        alt: "NMU BS Nursing GPA Studio social preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NMU BS Nursing GPA Studio by Eagle Soft",
    description:
      "Estimate GPA, CGPA, first 50 aggregate, and required final exam marks for BS Nursing.",
    images: ["og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
