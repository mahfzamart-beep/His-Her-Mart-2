import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, HelpCircle } from "lucide-react";

export const metadata: Metadata = {
 title: "সাধারণ জিজ্ঞাসা",
 description: "মেলো অ্যান্ড কো.-এর মেনু, অর্ডার, ডেলিভারি ও গ্রাহক সহায়তা সম্পর্কে প্রয়োজনীয় তথ্য।",
 openGraph: { title: "সাধারণ জিজ্ঞাসা | Mellow & Co.", description: "Everything you need to know before your next coffee, matcha or dessert moment.", siteName: "Mellow & Co.", locale: "bn_BD", type: "website" }
};

const faqs = [
 { category: "আমাদের মেনু", question: "মেলো অ্যান্ড কো. থেকে কী অর্ডার করতে পারি?", answer: "আমাদের বর্তমান মেনুতে রয়েছে ব্ল্যাক কফি বোতল, ক্যাপুচিনো বোতল, ম্যাচা লাতে বোতল এবং বিশেষ মিস তিরামিসু। প্রতিটি পণ্যের কার্ডে দাম ও প্রাপ্যতা দেওয়া আছে।" },
 { category: "অর্ডার", question: "কীভাবে অর্ডার দেব?", answer: "পণ্য বেছে নিয়ে ‘ব্যাগে যোগ করুন’ চাপুন, অথবা সরাসরি অর্ডার দিতে ‘এখনই অর্ডার করুন’ নির্বাচন করুন। যোগাযোগের তথ্য দিন, চালু ডেলিভারি এলাকা বেছে নিন এবং অর্ডার নিশ্চিত করার আগে চার্জ ও মোট মূল্য দেখে নিন।" },
 { category: "আপনার ব্যাগ", question: "অর্ডারের পণ্যের সংখ্যা কি পরিবর্তন করা যাবে?", answer: "হ্যাঁ। চেকআউটের আগে ব্যাগ খুলে পণ্যের সংখ্যা বাড়াতে বা কমাতে পারবেন। অর্ডার জমা দেওয়ার সময় বর্তমান দাম ও মজুত যাচাই করা হয়।" },
 { category: "পেমেন্ট", question: "কোন পদ্ধতিতে পেমেন্ট করা যাবে?", answer: "বর্তমানে ক্যাশ অন ডেলিভারি চালু আছে। পণ্য পৌঁছালে নিশ্চিত করা মোট মূল্য পরিশোধ করুন। ব্যক্তিগত মোবাইল ওয়ালেট নম্বরে অগ্রিম টাকা পাঠাতে বলা হয় না।" },
 { category: "ডেলিভারি", question: "মেলো অ্যান্ড কো. কোথায় ডেলিভারি দেয়?", answer: "বর্তমানে সিলেট শহরের নির্বাচিত এলাকায় ডেলিভারি দেওয়া হয়। অর্ডার দেওয়ার আগে চেকআউটে চালু এলাকা নির্বাচন করলে ডেলিভারি চার্জ দেখতে পাবেন।" },
 { category: "অর্ডার ট্র্যাকিং", question: "আগের অর্ডারের অবস্থা কীভাবে দেখব?", answer: "‘অর্ডার ট্র্যাক করুন’ পেজে গিয়ে অর্ডার নম্বর ও অর্ডার দেওয়ার সময় ব্যবহৃত একই মোবাইল নম্বর লিখুন।", link: "/track-order", linkLabel: "অর্ডার ট্র্যাক করুন" },
 { category: "গ্রাহক সহায়তা", question: "টিমের সঙ্গে কীভাবে যোগাযোগ করব?", answer: "+8801410025287 নম্বরে হোয়াটসঅ্যাপে বার্তা পাঠান। আগের অর্ডার সম্পর্কে জানতে অর্ডার নম্বরটি উল্লেখ করুন।", link: "https://wa.me/8801410025287", linkLabel: "মেলো অ্যান্ড কো.-এর সঙ্গে কথা বলুন" }
];

export default function FaqPage() {
 return <main className="faq-shell">
  <header className="faq-top"><Link href="/" className="faq-back"><ArrowLeft size={16}/> মেনুতে ফিরুন</Link><Link href="/track-order" className="faq-track">অর্ডার ট্র্যাক করুন <ArrowRight size={15}/></Link></header>
  <section className="faq-intro"><div className="faq-mark"><HelpCircle size={22}/></div><p className="eyebrow">মেলো অ্যান্ড কো. · গ্রাহক সহায়তা</p><h1>জেনে রাখুন।<br/><em>প্রথম চুমুকের আগে।</em></h1><p>বোতলজাত কফি, ম্যাচা, বিশেষ ডেজার্ট, সিলেটের ডেলিভারি ও অর্ডার সংক্রান্ত সহজ উত্তর।</p></section>
  <section className="faq-list" aria-label="সাধারণ জিজ্ঞাসা">
   {faqs.map((item,index)=><details className="faq-item" key={item.question} open={index===0}><summary><span className="faq-number">{String(index+1).padStart(2,"0")}</span><span className="faq-question"><small>{item.category}</small><b>{item.question}</b></span><span className="faq-toggle" aria-hidden="true">+</span></summary><div className="faq-answer"><p>{item.answer}</p>{"link" in item&&item.link&&(item.link.startsWith("http")?<a href={item.link} target="_blank" rel="noreferrer">{item.linkLabel} <ArrowRight size={14}/></a>:<Link href={item.link}>{item.linkLabel} <ArrowRight size={14}/></Link>)}</div></details>)}
  </section>
  <footer className="faq-footer"><p className="eyebrow">গ্রাহক সহায়তা · হোয়াটসঅ্যাপ +৮৮০১৪১০০২৫২৮৭</p><h2>একটু মুহূর্ত।<br/><em>অনেকটা প্রশান্তি।</em></h2><Link className="primary-btn" href="/">মেনু দেখুন <ArrowRight size={16}/></Link></footer>
 </main>;
}
