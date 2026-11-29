import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = {
  title: "Miss Can Cake | Owner Studio",
  description: "Securely manage Miss Can Cake orders, desserts, stock, delivery, customers and business operations.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
