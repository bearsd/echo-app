import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { AppProvider } from "@/lib/app-context";
import { AppShell } from "@/components/AppShell";
import { QuickCapture } from "@/components/QuickCapture";
import { ToastProvider } from "@/components/Toast";

export const metadata: Metadata = {
  title: "闪念空间",
  description: "捕捉每一个一闪而过的灵感",
};

const themeInitScript = `
(function() {
  try {
    var t = localStorage.getItem('flash-theme');
    if (!t) t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    if (t === 'dark') document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
        />
      </head>
      <body className="min-h-full text-zinc-900 dark:text-zinc-100">
        <AppProvider>
          <ToastProvider>
            <AppShell>{children}</AppShell>
            <QuickCapture />
          </ToastProvider>
        </AppProvider>
      </body>
    </html>
  );
}
