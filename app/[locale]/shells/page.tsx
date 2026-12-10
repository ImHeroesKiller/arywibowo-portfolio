import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import { ShellLibraryClient } from "@/components/shell-library-client";
import { type Locale, routing } from "@/i18n/routing";
import { createPageMetadata } from "@/lib/seo";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const metadata = createPageMetadata({
    title: "Windows Shell Library",
    description:
      "Kumpulan PowerShell dan Windows shell utilities milik Ary Wibowo.",
    path: "/shells",
    locale: locale as Locale,
  });

  return {
    ...metadata,
    robots: {
      index: false,
      follow: false,
      nocache: true,
    },
  };
}

export default async function ShellLibraryPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <ShellLibraryClient locale={locale as Locale} />;
}
