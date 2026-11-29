import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, HelpCircle } from "lucide-react";

export const metadata: Metadata = {
 title: "FAQs",
 description: "Helpful answers about the Mellow & Co. menu, ordering, delivery and customer support in Sylhet.",
 openGraph: { title: "FAQs | Mellow & Co.", description: "Everything you need to know before your next coffee, matcha or dessert moment.", siteName: "Mellow & Co.", locale: "en_BD", type: "website" }
};

const faqs = [
 { category: "Our menu", question: "What can I order from Mellow & Co.?", answer: "Our current menu includes Black Coffee Bottle, Cappuccino Bottle, Matcha Latte Bottle and our signature Miss Tiramisu. Availability and prices are shown on each product card." },
 { category: "Ordering", question: "How do I place an order?", answer: "Choose a product and use Add to Bag to collect a few items, or choose Order Now to go straight to checkout. Enter your contact details, select an active Sylhet delivery area and review the delivery fee and total before placing the order." },
 { category: "Your bag", question: "Can I change my order quantity?", answer: "Yes. Open Your Bag to increase or decrease quantities before checkout. Items are checked against current price and stock when the order is submitted." },
 { category: "Payment", question: "Which payment method is available?", answer: "Cash on Delivery is currently supported. Pay the confirmed order total when your order arrives. We do not ask customers to send advance payment to a personal mobile-wallet number." },
 { category: "Delivery", question: "Where does Mellow & Co. deliver?", answer: "We currently deliver in selected areas of Sylhet City. Choose an active area at checkout to see its delivery charge before placing your order." },
 { category: "Order tracking", question: "How can I check an existing order?", answer: "Open Track Order and enter the order number from your confirmation together with the same mobile number used at checkout.", link: "/track-order", linkLabel: "Track an order" },
 { category: "Customer support", question: "How can I contact the team?", answer: "Send us a WhatsApp message at +8801410025287. For an existing order, include the order number so we can identify it more quickly.", link: "https://wa.me/8801410025287", linkLabel: "Chat with Mellow & Co." }
];

export default function FaqPage() {
 return <main className="faq-shell">
  <header className="faq-top"><Link href="/" className="faq-back"><ArrowLeft size={16}/> Back to menu</Link><Link href="/track-order" className="faq-track">Track order <ArrowRight size={15}/></Link></header>
  <section className="faq-intro"><div className="faq-mark"><HelpCircle size={22}/></div><p className="eyebrow">MELLOW & CO. · CUSTOMER CARE</p><h1>Good to know.<br/><em>Before your first sip.</em></h1><p>Clear answers about bottled coffee, matcha, our signature dessert, Sylhet delivery and order care.</p></section>
  <section className="faq-list" aria-label="Frequently asked questions">
   {faqs.map((item,index)=><details className="faq-item" key={item.question} open={index===0}><summary><span className="faq-number">{String(index+1).padStart(2,"0")}</span><span className="faq-question"><small>{item.category}</small><b>{item.question}</b></span><span className="faq-toggle" aria-hidden="true">+</span></summary><div className="faq-answer"><p>{item.answer}</p>{"link" in item&&item.link&&(item.link.startsWith("http")?<a href={item.link} target="_blank" rel="noreferrer">{item.linkLabel} <ArrowRight size={14}/></a>:<Link href={item.link}>{item.linkLabel} <ArrowRight size={14}/></Link>)}</div></details>)}
  </section>
  <footer className="faq-footer"><p className="eyebrow">CUSTOMER SUPPORT · WHATSAPP +8801410025287</p><h2>A little moment.<br/><em>A lot of mellow.</em></h2><Link className="primary-btn" href="/">Explore the menu <ArrowRight size={16}/></Link></footer>
 </main>;
}
