import type { Metadata } from "next";
import Link from "next/link";
import PwaInstallCard from "../../components/PwaInstallCard";

export const metadata: Metadata = {
  title: "Install the App",
  description: "Install Mellow & Co. on your phone for one-tap access to the coffee, matcha and dessert menu, delivery updates and order tracking.",
  robots: { index: false, follow: true }
};

export default function InstallPage() {
  return (
    <main className="pwa-install-page">
      <header className="pwa-install-header">
        <Link href="/" aria-label="Back to Mellow & Co."><img src="/mellow-co-app-icon.svg" alt="Mellow & Co." /></Link>
        <Link href="/" className="pwa-back-link">Back to store</Link>
      </header>
      <PwaInstallCard />
      <footer className="pwa-install-footer">© 2026 Mellow & Co. · <Link href="/faq">Help & FAQs</Link></footer>
    </main>
  );
}
