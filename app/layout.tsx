import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LLM Cost Optimizer: see how much you could save on AI API bills",
  description:
    "Free tool: describe your LLM usage and get an instant breakdown of cheaper models, caching and batch savings.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}