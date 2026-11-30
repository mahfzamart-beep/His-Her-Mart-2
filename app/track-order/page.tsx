"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { ArrowLeft, PackageSearch, Search, Truck } from "lucide-react";

type TrackedItem = { product_name: string; quantity: number; unit_price: number; line_total: number };
type TrackedOrder = { found: boolean; order_number: string; created_at: string; order_status: string; payment_status: string; payment_method: string; subtotal: number; delivery_charge: number; total: number; free_shipping_applied: boolean; items: TrackedItem[] };
const money = (n: number) => new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(Number(n || 0));
const statusLabel: Record<string, string> = { pending: "দোকানের নিশ্চিতকরণের অপেক্ষায়", confirmed: "নিশ্চিত হয়েছে", processing: "আপনার অর্ডার প্রস্তুত হচ্ছে", shipped: "পথে রয়েছে", delivered: "ডেলিভারি সম্পন্ন", cancelled: "বাতিল", returned: "ফেরত" };

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const requestedOrder = new URLSearchParams(window.location.search).get("order");
    if (requestedOrder) setOrderNumber(requestedOrder.trim().toUpperCase());
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setOrder(null);
    if (!supabase) { setError("অর্ডার ট্র্যাকিং সাময়িকভাবে বন্ধ রয়েছে।"); return; }
    setBusy(true);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke("track-guest-order", {
        body: { order_number: orderNumber.trim().toUpperCase(), customer_phone: phone.trim() }
      });
      if (invokeError) throw invokeError;
      if (!data?.order?.found) throw new Error("এই তথ্য দিয়ে কোনো অর্ডার পাওয়া যায়নি। অর্ডার নম্বর ও ফোন নম্বর যাচাই করুন।");
      const foundOrder=data.order as TrackedOrder;
      setOrder(foundOrder);
      try{
        const key="mellow-co-orders-v1";
        const previous=JSON.parse(localStorage.getItem(key)||"[]");
        const merged=[foundOrder,...(Array.isArray(previous)?previous.filter((x:any)=>x?.order_number!==foundOrder.order_number):[])].slice(0,20);
        localStorage.setItem(key,JSON.stringify(merged));
      }catch(storageError){console.warn("Could not save this order to local history.",storageError)}
    } catch (err) {
      setError(err instanceof Error ? err.message : "তথ্য যাচাই করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally { setBusy(false); }
  }

  return <main className="tracking-shell">
    <header className="tracking-top">
      <div className="tracking-header-links"><Link href="/" className="tracking-back"><ArrowLeft size={16} /> মেনুতে ফিরুন</Link><Link href="/my-orders" className="tracking-back">আমার অর্ডার</Link></div>
      <Link href="/" className="tracking-brand">Mellow<span>& Co.</span><small>কফি · ম্যাচা · ডেজার্ট</small></Link>
    </header>
    <section className="tracking-card">
      <div className="tracking-icon"><PackageSearch size={25} /></div>
      <p className="eyebrow">মেলো অ্যান্ড কো. · অর্ডার সহায়তা</p>
      <h1>আপনার অর্ডার <em>ট্র্যাক করুন।</em></h1>
      <p className="tracking-intro">অর্ডার নিশ্চিতকরণের সময় পাওয়া নম্বর এবং অর্ডার দেওয়ার সময় ব্যবহৃত মোবাইল নম্বর লিখুন।</p>
      <form onSubmit={submit} className="tracking-form">
        <label>অর্ডার নম্বর<input required value={orderNumber} onChange={e => setOrderNumber(e.target.value.toUpperCase())} placeholder="অর্ডার নম্বর লিখুন" /></label>
        <label>অর্ডার দেওয়ার সময় ব্যবহৃত মোবাইল নম্বর<input required type="tel" inputMode="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="01XXXXXXXXX" /></label>
        {error && <p className="tracking-error" role="alert">{error}</p>}
        <button className="primary-btn" disabled={busy}>{busy ? "যাচাই হচ্ছে…" : "অর্ডার ট্র্যাক করুন"} <Search size={15} /></button>
      </form>
      {order && <section className="tracked-result" aria-live="polite">
        <div className="tracked-result-head"><div><small>অর্ডার নম্বর</small><b>{order.order_number}</b></div><span className={"order-status status-" + order.order_status}>{statusLabel[order.order_status] || order.order_status}</span></div>
        <p className="tracked-date">অর্ডার দেওয়া হয়েছে {new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(order.created_at))}</p>
        <div className="tracking-progress"><Truck size={19} /><div><b>{statusLabel[order.order_status] || order.order_status}</b><small>পেমেন্ট: {order.payment_method?.replaceAll("_", " ").toUpperCase()} · {order.payment_status}</small></div></div>
        <h2>এই অর্ডারের পণ্য</h2>
        {order.items?.map((item, index) => <div className="tracked-item" key={index}><div><b>{item.product_name}</b><small>পরিমাণ {item.quantity} × {money(Number(item.unit_price))}</small></div><strong>{money(Number(item.line_total))}</strong></div>)}
        <div className="tracked-total"><div><span>পণ্যের মোট</span><b>{money(Number(order.subtotal))}</b></div><div><span>ডেলিভারি</span><b>{order.free_shipping_applied ? "বিনামূল্যে" : Number(order.delivery_charge) > 0 ? money(Number(order.delivery_charge)) : "নিশ্চিত করা হবে"}</b></div><div className="tracked-grand"><span>{!order.free_shipping_applied && Number(order.delivery_charge) === 0 ? "পণ্যের মূল্য · ডেলিভারি চার্জ বাকি" : "সর্বমোট"}</span><b>{money(Number(order.total))}</b></div></div>
        <p className="tracking-privacy">আপনার গোপনীয়তার জন্য এই পেজে ডেলিভারির ঠিকানা বা ইমেইল দেখানো হয় না।</p>
      </section>}
    </section>
    <footer className="tracking-footer">সাহায্য দরকার? <a href="https://wa.me/8801410025287" target="_blank" rel="noreferrer">হোয়াটসঅ্যাপ +৮৮০১৪১০০২৫২৮৭</a></footer>
  </main>;
}