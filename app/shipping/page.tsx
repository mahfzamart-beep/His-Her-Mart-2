import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Truck } from "lucide-react";

export const metadata: Metadata = {
 title: "ডেলিভারির তথ্য",
 description: "সিলেট শহরে মেলো অ্যান্ড কো.-এর ডেলিভারি এলাকা, চার্জ ও অর্ডারের তথ্য।",
 openGraph: { title: "ডেলিভারির তথ্য | Mellow & Co.", description: "Local delivery, charges and order updates from Mellow & Co.", siteName: "Mellow & Co.", locale: "bn_BD", type: "website" }
};

export default function ShippingPage() {
 return <main className="policy-shell">
  <header className="policy-top"><Link href="/" className="tracking-back"><ArrowLeft size={16}/> মেনুতে ফিরুন</Link><Link href="/" className="tracking-brand">Mellow<span>& Co.</span><small>কফি · ম্যাচা · ডেজার্ট</small></Link></header>
  <article className="policy-card">
   <div className="tracking-icon"><Truck size={24}/></div><p className="eyebrow">স্থানীয় ডেলিভারি · সিলেট শহর</p><h1>ডেলিভারি, <em>সহজভাবে।</em></h1><p className="policy-lead">সিলেট শহরের নির্বাচিত এলাকায় কফি, ম্যাচা ও ডেজার্ট পৌঁছে দিচ্ছি।</p>
   <section className="policy-section"><h2>কোথায় ডেলিভারি দিই</h2><p>মেলো অ্যান্ড কো.-এর ওয়েবসাইটে চালু থাকা এলাকাগুলোতেই আপাতত ডেলিভারি দেওয়া হয়। আপনার ঠিকানায় ডেলিভারি সম্ভব কি না নিশ্চিত করতে চেকআউটে এলাকা নির্বাচন করুন।</p></section>
   <section className="policy-section"><h2>ডেলিভারি চার্জ</h2><p>প্রতিটি চালু এলাকার ডেলিভারি চার্জ আলাদা। অর্ডার দেওয়ার আগে চেকআউটে নির্বাচিত এলাকার সঠিক চার্জ দেখানো হবে।</p></section>
   <section className="policy-section"><h2>পেমেন্ট</h2><p>বর্তমানে ক্যাশ অন ডেলিভারি চালু আছে। পণ্য পৌঁছালে নিশ্চিত করা মোট মূল্য পরিশোধ করুন। ব্যক্তিগত মোবাইল ওয়ালেট নম্বরে অগ্রিম টাকা চাওয়া হয় না।</p></section>
   <section className="policy-section"><h2>অর্ডারের আপডেট</h2><p>অর্ডারের অবস্থা দেখতে নিশ্চিতকরণ বার্তায় পাওয়া অর্ডার নম্বর ও অর্ডার দেওয়ার সময় ব্যবহৃত একই মোবাইল নম্বর দিন।</p><Link className="policy-link" href="/track-order">অর্ডার ট্র্যাক করুন <ArrowRight size={15}/></Link></section>
   <p className="policy-updated">সাহায্য দরকার? মেলো অ্যান্ড কো.-এর সঙ্গে যোগাযোগ করুন: <a href="https://wa.me/8801410025287" target="_blank" rel="noreferrer">হোয়াটসঅ্যাপ +৮৮০১৪১০০২৫২৮৭</a>.</p><Link href="/faq" className="policy-secondary">সাধারণ জিজ্ঞাসা পড়ুন</Link>
  </article>
 </main>;
}
