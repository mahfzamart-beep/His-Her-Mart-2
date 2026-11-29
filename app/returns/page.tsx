import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
 title: "Order Care",
 description: "How to check a Mellow & Co. order and contact the team about damaged, incorrect or missing items.",
 openGraph: { title: "Order Care | Mellow & Co.", description: "A few simple checks to help us look after your Mellow & Co. order.", siteName: "Mellow & Co.", locale: "en_BD", type: "website" }
};

export default function ReturnsPage() {
 return <main className="policy-shell">
  <header className="policy-top"><Link href="/" className="tracking-back"><ArrowLeft size={16}/> Back to menu</Link><Link href="/" className="tracking-brand">Mellow<span>& Co.</span><small>COFFEE · MATCHA · DESSERTS</small></Link></header>
  <article className="policy-card">
   <div className="tracking-icon"><ShieldCheck size={24}/></div><p className="eyebrow">CUSTOMER CARE</p><h1>Your order,<br/><em>checked with care.</em></h1><p className="policy-lead">Please check your items when they arrive and let us know promptly if something is not right.</p>
   <section className="policy-section"><h2>Check your order at delivery</h2><p>While the delivery person is present, check that you have received the correct products and quantities. Please contact our team promptly if an item is missing, incorrect or damaged.</p></section>
   <section className="policy-section"><h2>Report a problem</h2><p>Share your order number and explain what went wrong. Clear photos of the item or packaging can help our team review the issue, where appropriate.</p></section>
   <section className="policy-section"><h2>Need assistance?</h2><p>Our team will review your report and guide you through the next step. Food and drink concerns are handled individually.</p><a className="policy-link" href="https://wa.me/8801410025287" target="_blank" rel="noreferrer">Contact Mellow & Co. on WhatsApp <ArrowRight size={15}/></a></section>
   <p className="policy-updated">This page does not promise an unconditional return or refund and does not affect any rights available under applicable consumer-protection law.</p><Link href="/faq" className="policy-secondary">Read our FAQs</Link>
  </article>
 </main>;
}
