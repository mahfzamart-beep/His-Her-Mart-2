"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, PackageCheck, Search, ShoppingBag, Trash2 } from "lucide-react";

type SavedItem={product_name:string;quantity:number;unit_price:number;line_total:number};
type SavedOrder={found:boolean;order_number:string;created_at:string;order_status:string;payment_status:string;payment_method:string;subtotal:number;delivery_charge:number;total:number;free_shipping_applied:boolean;items:SavedItem[]};
const KEY="mellow-co-orders-v1";
const money=(n:number)=>new Intl.NumberFormat("en-BD",{style:"currency",currency:"BDT",maximumFractionDigits:0}).format(Number(n||0));
const labels:Record<string,string>={pending:"দোকানের নিশ্চিতকরণের অপেক্ষায়",confirmed:"নিশ্চিত হয়েছে",processing:"প্রস্তুত হচ্ছে",shipped:"ডেলিভারির পথে",delivered:"ডেলিভারি সম্পন্ন",cancelled:"বাতিল",returned:"ফেরত"};

export default function MyOrdersPage(){
 const [orders,setOrders]=useState<SavedOrder[]>([]);
 const [ready,setReady]=useState(false);
 const [highlight,setHighlight]=useState("");
 useEffect(()=>{
  try{
   const parsed=JSON.parse(localStorage.getItem(KEY)||"[]");
   if(Array.isArray(parsed))setOrders(parsed.filter((x:any)=>x&&typeof x.order_number==="string"&&Array.isArray(x.items)));
  }catch{setOrders([])}
  const requested=new URLSearchParams(window.location.search).get("order");
  if(requested)setHighlight(requested.toUpperCase());
  setReady(true);
 },[]);
 const sorted=useMemo(()=>[...orders].sort((a,b)=>new Date(b.created_at).getTime()-new Date(a.created_at).getTime()),[orders]);
 function removeOrder(number:string){
  const next=orders.filter(o=>o.order_number!==number);
  setOrders(next);
  try{localStorage.setItem(KEY,JSON.stringify(next))}catch{}
 }
 return <main className="mcc-my-orders">
  <header className="mcc-orders-header">
   <Link href="/" className="mcc-orders-back"><ArrowLeft size={16}/> মেনুতে ফিরুন</Link>
   <Link href="/" className="mcc-orders-brand">MELLOW <span>& CO.</span><small>কফি · ম্যাচা · ডেজার্ট</small></Link>
  </header>
  <section className="mcc-orders-main">
   <div className="mcc-orders-kicker">আপনার ব্যক্তিগত অর্ডার তালিকা</div>
   <h1>আমার <em>অর্ডার।</em></h1>
   <p className="mcc-orders-intro">এই ব্রাউজার থেকে করা এবং এখানে খুঁজে পাওয়া অর্ডারগুলো এক জায়গায় দেখুন। নতুন অর্ডার নিশ্চিত হলেই তালিকায় যোগ হবে।</p>
   <div className="mcc-orders-actions">
    <Link href="/track-order" className="mcc-orders-track"><Search size={16}/> পুরোনো অর্ডার খুঁজুন</Link>
    <Link href="/#collections" className="mcc-orders-shop">কেনাকাটা করুন <ArrowRight size={16}/></Link>
   </div>
   {!ready?<p className="mcc-orders-empty">অর্ডার লোড হচ্ছে…</p>:sorted.length===0?
    <div className="mcc-orders-empty"><ShoppingBag size={30}/><h2>এখনো কোনো অর্ডার সেভ হয়নি</h2><p>নতুন অর্ডার করলে সেটি এখানে নিজে থেকেই দেখা যাবে। আগে করা অর্ডার থাকলে অর্ডার নম্বর ও ফোন দিয়ে একবার খুঁজে নিন।</p><Link href="/track-order" className="mcc-orders-track">আগের অর্ডার খুঁজুন <ArrowRight size={16}/></Link></div>:
    <div className="mcc-orders-list">{sorted.map(order=><article className={"mcc-order-card "+(highlight===order.order_number?"is-highlighted":"")} key={order.order_number}>
      <div className="mcc-order-top"><div><small>অর্ডার নম্বর</small><b>{order.order_number}</b></div><span className={"mcc-order-status status-"+order.order_status}>{labels[order.order_status]||order.order_status}</span></div>
      <p className="mcc-order-date">{new Intl.DateTimeFormat("bn-BD",{dateStyle:"medium",timeStyle:"short"}).format(new Date(order.created_at))}</p>
      <div className="mcc-order-items">{order.items.map((item,i)=><div key={i}><span>{item.product_name} × {item.quantity}</span><b>{money(item.line_total)}</b></div>)}</div>
      <div className="mcc-order-total"><span>সর্বমোট</span><b>{money(order.total)}</b></div>
      <div className="mcc-order-buttons"><Link href={"/track-order?order="+encodeURIComponent(order.order_number)} className="mcc-orders-track">সর্বশেষ অবস্থা দেখুন <ArrowRight size={15}/></Link><button type="button" onClick={()=>removeOrder(order.order_number)} aria-label={order.order_number+" তালিকা থেকে সরান"}><Trash2 size={15}/> তালিকা থেকে সরান</button></div>
     </article>)}</div>
   }
   <p className="mcc-orders-note">গুরুত্বপূর্ণ: এই তালিকা শুধু এই ডিভাইস ও ব্রাউজারে সেভ থাকে। ব্রাউজারের ডেটা মুছে গেলে তালিকাও মুছে যেতে পারে। অর্ডারের আসল তথ্য আমাদের সার্ভারে সংরক্ষিত থাকে।</p>
  </section>
  <footer className="mcc-orders-footer">সাহায্য দরকার? <a href="https://wa.me/8801410025287" target="_blank" rel="noreferrer">হোয়াটসঅ্যাপে যোগাযোগ করুন</a></footer>
 </main>;
}
