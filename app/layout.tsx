import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FC26 Lab — Guia de comandos para PS5",
  description: "Comandos, dribles, finalizações, defesa e técnicas avançadas para jogar melhor EA SPORTS FC 26 no PS5.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
