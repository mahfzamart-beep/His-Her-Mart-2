import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
 title: "অর্ডার সংক্রান্ত সহায়তা",
 description: "মেলো অ্যান্ড কো.-এর অর্ডার পরীক্ষা করা এবং ক্ষতিগ্রস্ত, ভুল বা অনুপস্থিত পণ্য সম্পর্কে যোগাযোগের নিয়ম।",
 openGraph: { title: "অর্ডার সংক্রান্ত সহায়তা | Mellow & Co.", description: "A few simple checks to help us look after your Mellow & Co. order.", siteName: "Mellow & Co.", locale: "en_BD", type: "website" }
};

export default function ReturnsPage() {
 return <main className="policy-shell">
  <header className="policy-top"><Link href="/" className="tracking-back"><ArrowLeft size={16}/> মেনুতে ফিরুন</Link><Link href="/" className="tracking-brand">Mellow<span>& Co.</span><small>কফি · ম্যাচা · ডেজার্ট</small></Link></header>
  <article className="policy-card">
   <div className="tracking-icon"><ShieldCheck size={24}/></div><p className="eyebrow">গ্রাহক সহায়তা</p><h1>আপনার অর্ডার,<br/><em>যত্ন নিয়ে যাচাই করুন।</em></h1><p className="policy-lead">পণ্য পৌঁছালে পরীক্ষা করে নিন। কোনো সমস্যা থাকলে দ্রুত আমাদের জানান।</p>
   <section className="policy-section"><h2>ডেলিভারির সময় অর্ডার পরীক্ষা করুন</h2><p>ডেলিভারিম্যান থাকা অবস্থায় সঠিক পণ্য ও পরিমাণ বুঝে নিন। কোনো পণ্য কম, ভুল বা ক্ষতিগ্রস্ত হলে দ্রুত আমাদের সঙ্গে যোগাযোগ করুন।</p></section>
   <section className="policy-section"><h2>সমস্যা জানান</h2><p>অর্ডার নম্বর দিয়ে সমস্যাটি বিস্তারিত জানান। প্রয়োজনে পণ্য বা প্যাকেটের পরিষ্কার ছবি পাঠালে বিষয়টি বুঝতে সুবিধা হবে।</p></section>
   <section className="policy-section"><h2>সহায়তা প্রয়োজন?</h2><p>আমাদের টিম আপনার অভিযোগ পর্যালোচনা করে পরবর্তী পদক্ষেপ জানাবে। খাবার ও পানীয় সংক্রান্ত বিষয় আলাদাভাবে বিবেচনা করা হয়।</p><a className="policy-link" href="https://wa.me/8801410025287" target="_blank" rel="noreferrer">হোয়াটসঅ্যাপে মেলো অ্যান্ড কো.-এর সঙ্গে যোগাযোগ করুন <ArrowRight size={15}/></a></section>
   <p className="policy-updated">এই পেজে নিঃশর্ত ফেরত বা অর্থ ফেরতের নিশ্চয়তা দেওয়া হচ্ছে না। প্রযোজ্য ভোক্তা-অধিকার আইনে আপনার যে অধিকার রয়েছে, তা অক্ষুণ্ণ থাকবে।</p><Link href="/faq" className="policy-secondary">সাধারণ জিজ্ঞাসা পড়ুন</Link>
  </article>
 </main>;
}
