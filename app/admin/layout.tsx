import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = {
  title: "Mellow & Co. | Owner Studio",
  description: "Securely manage Mellow & Co. orders, coffee, desserts, stock, delivery, customers and business operations.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
