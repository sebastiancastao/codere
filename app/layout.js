import "./globals.css";

export const metadata = {
  title: "Codere SEO Dashboard",
  description: "Visualización Next.js para el export de Ahrefs de codere.com.co",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
