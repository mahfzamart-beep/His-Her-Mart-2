import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, HelpCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description: "Helpful answers about the Miss Can Cake menu, ordering, delivery and customer support in Sylhet.",
};

const faqs = [
  { category: "The menu", question: "What can I order from Miss Can Cake?", answer: "Our current menu features Black Coffee Bottle, Cappuccino Bottle, Matcha Latte Bottle and Miss Tiramisu. Availability and current prices are shown on the homepage." },
  { category: "Product details", question: "Where can I find serving size and ingredient details?", answer: "We only publish product details that have been confirmed by our team. If a detail is not shown on the product page, please contact us on WhatsApp before ordering." },
  { category: "Ordering", question: "How do I place an order?", answer: "Choose a product, add it to your bag or select Order Now, enter your contact and delivery details, then review the subtotal, delivery charge and total before placing your order." },
  { category: "Payment", question: "How can I pay?", answer: "Cash on Delivery is currently available. Pay the confirmed order total when your order arrives. We do not ask customers to send advance payments to personal wallet numbers." },
  { category: "Delivery", question: "Where do you deliver?", answer: "We currently deliver to selected areas of Sylhet City. Active areas and their delivery charges are displayed on the website and at checkout." },
  { category: "Order updates", question: "How can I track my order?", answer: "Use the order number from your confirmation and the same mobile number used at checkout on our Track Order page.", link: "/track-order", linkLabel: "Track an order" },
  { category: "Customer support", question: "How can I contact the team?", answer: "Message us on WhatsApp at +8801410025287. For an existing order, include your order number so we can help faster.", link: "https://wa.me/8801410025287", linkLabel: "Chat on WhatsApp" }
];

export default function FaqPage() {
  return (
    <main className="faq-shell">
      <header className="faq-top">
        <Link href="/" className="faq-back"><ArrowLeft size={16} /> Back to menu</Link>
        <Link href="/track-order" className="faq-track">Track order <ArrowRight size={15} /></Link>
      </header>
      <section className="faq-intro">
        <div className="faq-mark"><HelpCircle size={22} /></div>
        <p className="eyebrow">MISS CAN CAKE · CUSTOMER CARE</p>
        <h1>Good to know.<br /><em>Before the first bite.</em></h1>
        <p>Clear answers about our menu, ordering, Sylhet delivery and order care.</p>
      </section>
      <section className="faq-list" aria-label="Frequently asked questions">
        {faqs.map((item, index) => (
          <details className="faq-item" key={item.question} open={index === 0}>
            <summary>
              <span className="faq-number">{String(index + 1).padStart(2, "0")}</span>
              <span className="faq-question"><small>{item.category}</small><b>{item.question}</b></span>
              <span className="faq-toggle" aria-hidden="true">+</span>
            </summary>
            <div className="faq-answer">
              <p>{item.answer}</p>
              {"link" in item && item.link && (
                item.link.startsWith("http") ? <a href={item.link} target="_blank" rel="noreferrer">{item.linkLabel} <ArrowRight size={14} /></a> : <Link href={item.link}>{item.linkLabel} <ArrowRight size={14} /></Link>
              )}
            </div>
          </details>
        ))}
      </section>
      <footer className="faq-footer">
        <p className="eyebrow">CUSTOMER SUPPORT · WHATSAPP +8801410025287</p>
        <h2>A little cup.<br/><em>Big happiness.</em></h2>
        <Link className="primary-btn" href="/">Explore the menu <ArrowRight size={16} /></Link>
      </footer>
    </main>
  );
}
