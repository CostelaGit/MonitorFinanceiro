import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MonitorFinanceiro",
  description:
    "Controle de finanças pessoais com fluxo de caixa, previsão de quitação de dívidas, evolução patrimonial e calendário financeiro.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
