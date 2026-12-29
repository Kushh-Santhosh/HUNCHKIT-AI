// Local diagnostics use system fonts so startup works offline.
import "./globals.css";
export const metadata = { title: "HunchKit · Research studio" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
