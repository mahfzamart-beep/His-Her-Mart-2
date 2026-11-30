"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag, Plus, Minus, Check, Share2, ZoomIn, X, Truck, MessageCircle } from "lucide-react";
import { supabase } from "../../../lib/supabase";

type Product={id:string;slug:string;name:string;description:string|null;price:number;compare_at_price:number|null;image_url:string|null;images:string[]|null;stock_quantity:number;category?:{name:string}|null};
const money=(n:number)=>new Intl.NumberFormat("en-BD",{style:"currency",currency:"BDT",maximumFractionDigits:0}).format(Number(n||0));
const BAG_KEY="mellow-co-bag-v1";
const productBnName=(name:string)=>({"Black Coffee Bottle":"ব্ল্যাক কফি বোতল","Cappuccino Bottle":"ক্যাপুচিনো বোতল","Matcha Latte Bottle":"ম্যাচা লাতে বোতল","Miss Tiramisu":"মিস তিরামিসু"}[name]||name);

export default function ProductDetailsPage({slug}:{slug:string}) {
 const [product,setProduct]=useState<Product|null>(null);
 const [busy,setBusy]=useState(true);
 const [qty,setQty]=useState(1);
 const [added,setAdded]=useState(false);
 const [inBagQty,setInBagQty]=useState(0);
 const [selectedImage,setSelectedImage]=useState("");
 const [purchaseError,setPurchaseError]=useState("");
 const [shareMessage,setShareMessage]=useState("");
 const [imageZoomOpen,setImageZoomOpen]=useState(false);

 useEffect(()=>{
  let active=true;
  async function load(){
   if(!supabase||!slug){setBusy(false);return}
   try{
    const {data,error}=await supabase.from("products").select("id,slug,name,description,price,compare_at_price,image_url,images,stock_quantity,category:categories(name)").eq("slug",slug).eq("is_active",true).maybeSingle();
    if(!active)return;
    if(!error&&data){
     const item=data as unknown as Product;setProduct(item);
     const urls=Array.from(new Set([item.image_url,...(Array.isArray(item.images)?item.images:[])].filter((url):url is string=>typeof url==="string"&&/^https?:\/\//i.test(url)))).slice(0,12);
     setSelectedImage(urls[0]||"");
    }
   }catch{if(active)setPurchaseError("পণ্যের তথ্য লোড করা যায়নি। অনুগ্রহ করে পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।")}
   finally{if(active)setBusy(false)}
  }
  void load();return()=>{active=false}
 },[slug]);

 const selectedCartKey=product?.id||"";
 useEffect(()=>{
  if(!product)return;
  try{const bag=JSON.parse(localStorage.getItem(BAG_KEY)||"{}") as Record<string,number>;setInBagQty(Number(bag[selectedCartKey]||0))}
  catch{setInBagQty(0)}
 },[product,selectedCartKey]);

 function addToBag(){
  if(!product)return;
  let bag:Record<string,number>={};
  try{const stored=JSON.parse(localStorage.getItem(BAG_KEY)||"{}");if(stored&&typeof stored==="object"&&!Array.isArray(stored))bag=stored}catch{bag={}}
  const current=Number(bag[selectedCartKey]||0),next=Math.min(10,Number(product.stock_quantity),current+qty);
  if(Number(product.price)<=0){setPurchaseError("এই পণ্যের দাম নিশ্চিত করা হচ্ছে। অনুগ্রহ করে আমাদের সঙ্গে যোগাযোগ করুন।");return}
  if(next<=current){setPurchaseError("আপনার চাহিদামতো পর্যাপ্ত পণ্য মজুত নেই।");return}
  bag[selectedCartKey]=next;localStorage.setItem(BAG_KEY,JSON.stringify(bag));setInBagQty(next);setPurchaseError("");setAdded(true);
 }
 async function shareProduct(){
  if(!product)return;const url=window.location.href;
  try{
   if(navigator.share){await navigator.share({title:productBnName(product.name)+" | Mellow & Co.",text:"একটু প্রশান্তির মুহূর্ত।",url});setShareMessage("শেয়ার করার জন্য প্রস্তুত")}
   else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);setShareMessage("পণ্যের লিংক কপি হয়েছে")}
   else setShareMessage("পণ্যটি শেয়ার করতে এই পেজের ঠিকানাটি কপি করুন");
  }catch(error){if(!(error instanceof DOMException&&error.name==="AbortError"))setShareMessage("এই মুহূর্তে শেয়ার করা যাচ্ছে না")}
 }
 function openBag(){window.location.assign("/?openBox=1")}
 function buyNow(){
  if(!product||Number(product.stock_quantity)<=0||Number(product.price)<=0)return;
  const requested=Math.max(1,Math.min(10,Number(product.stock_quantity),qty));
  window.location.assign("/?buyNow="+encodeURIComponent(product.id)+"&qty="+requested);
 }

 if(busy)return <main className="detail-shell"><p>মেলো অ্যান্ড কো.-এর পণ্যের তথ্য প্রস্তুত হচ্ছে…</p></main>;
 if(!product)return <main className="detail-shell"><p className="eyebrow">মেলো অ্যান্ড কো. · মেনু</p><h1>পণ্যটি পাওয়া যাচ্ছে না</h1><p>পণ্যটি সাময়িকভাবে অনুপলব্ধ অথবা তালিকা থেকে সরানো হয়েছে।</p><Link className="primary-btn" href="/">মেনুতে ফিরুন <ArrowLeft size={16}/></Link></main>;

 const stock=Number(product.stock_quantity||0),canBuy=stock>0&&Number(product.price)>0;
 const gallery=Array.from(new Set([product.image_url,...(Array.isArray(product.images)?product.images:[])].filter((url):url is string=>typeof url==="string"&&/^https?:\/\//i.test(url)))).slice(0,12);
 const icon=/matcha/i.test(product.name)?"🍵":/coffee|cappuccino/i.test(product.name)?"☕":"🍰";
 const structured={
  "@context":"https://schema.org","@type":"Product",name:productBnName(product.name),description:product.description||undefined,image:gallery,
  category:product.category?.name||undefined,brand:{"@type":"Brand",name:"Mellow & Co."},
  offers:{"@type":"Offer",priceCurrency:"BDT",price:Number(product.price),availability:stock>0?"https://schema.org/InStock":"https://schema.org/OutOfStock",url:"https://mellowco.vercel.app/products/"+encodeURIComponent(product.slug),itemCondition:"https://schema.org/NewCondition"}
 };

 return <main className="detail-shell">
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,"\\u003c")}}/>
  <header className="detail-top"><Link href="/" className="detail-back"><ArrowLeft size={16}/> মেনুতে ফিরুন</Link><div className="detail-top-actions"><button type="button" className="detail-share" onClick={shareProduct}><Share2 size={16}/> শেয়ার করুন</button></div></header>
  <div className="detail-grid">
   <div className="detail-gallery"><div className="detail-image">
    {selectedImage?<><img className="mcc-detail-product-image" src={selectedImage} alt={productBnName(product.name)}/><button type="button" className="detail-zoom-trigger" onClick={()=>setImageZoomOpen(true)} aria-label={"বড় করে দেখুন "+productBnName(product.name)+"-এর ছবি"}><ZoomIn size={18}/></button></>:<div className="mcc-detail-fallback" aria-label={productBnName(product.name)}><span>{icon}</span><b>MELLOW & CO.</b></div>}
   </div>
   {gallery.length>1&&<div className="detail-thumbnails" aria-label="More product photos">{gallery.map((url,index)=><button type="button" key={url} className={selectedImage===url?"detail-thumb active":"detail-thumb"} onClick={()=>setSelectedImage(url)} aria-label={"পণ্যের ছবি দেখুন "+(index+1)}><img src={url} alt={product.name+" · দৃশ্য "+(index+1)}/></button>)}</div>}</div>
   <section className="detail-copy">
    <p className="eyebrow">{product.category?.name||"মেলো অ্যান্ড কো. মেনু"}</p><h1>{productBnName(product.name)}</h1>
    <div className="detail-price">{money(Number(product.price))}{product.compare_at_price&&Number(product.compare_at_price)>Number(product.price)&&<del>{money(Number(product.compare_at_price))}</del>}</div>
    <p className="detail-stock">{stock>0?(stock<5?"সীমিত মজুত":"এখন পাওয়া যাচ্ছে"):"এই মুহূর্তে পাওয়া যাচ্ছে না"}</p>
    <p className="detail-description">{product.description||"প্রতিদিনের ছোট্ট প্রশান্তির মুহূর্তের জন্য যত্নে তৈরি।"}</p>
    <div className="detail-quantity"><span>পরিমাণ</span><div><button type="button" onClick={()=>setQty(v=>Math.max(1,v-1))} disabled={qty<=1}><Minus size={14}/></button><b>{qty}</b><button type="button" onClick={()=>setQty(v=>Math.min(stock,10,v+1))} disabled={qty>=stock||qty>=10}><Plus size={14}/></button></div></div>
    {purchaseError&&<p className="detail-purchase-error" role="alert">{purchaseError}</p>}
    <div className="detail-actions"><button type="button" className="primary-btn" onClick={inBagQty>0?openBag:addToBag} disabled={!canBuy}>{inBagQty>0?"ব্যাগ দেখুন ("+inBagQty+")":"ব্যাগে যোগ করুন"} {inBagQty>0?<ShoppingBag size={16}/>:<Plus size={16}/>}</button><button type="button" className="order-now-btn" onClick={buyNow} disabled={!canBuy}>এখনই অর্ডার করুন <ArrowRight size={16}/></button></div>
    {added&&<p className="detail-added"><Check size={15}/> আপনার ব্যাগে যোগ হয়েছে। <button type="button" onClick={openBag}>ব্যাগ দেখুন</button></p>}
    {shareMessage&&<p className="detail-share-message" role="status">{shareMessage}</p>}
    <a className="product-whatsapp-help" href={"https://wa.me/8801410025287?text="+encodeURIComponent("আসসালামু আলাইকুম মেলো অ্যান্ড কো., "+productBnName(product.name)+" সম্পর্কে আমার একটি প্রশ্ন আছে: https://mellowco.vercel.app/products/"+product.slug)} target="_blank" rel="noreferrer"><MessageCircle size={15}/> হোয়াটসঅ্যাপে মেলো অ্যান্ড কো.-কে জিজ্ঞাসা করুন</a>
    <div className="detail-assurance"><div><b>পণ্য হাতে পেয়ে মূল্য পরিশোধ</b><small>পণ্য পৌঁছালে মূল্য পরিশোধ করুন</small></div><div><b>সিলেটের নির্বাচিত এলাকায় ডেলিভারি</b><small>চেকআউটে এলাকার চার্জ দেখানো হবে</small></div><div><b>সাহায্য দরকার?</b><small><Link href="/faq">মেলো অ্যান্ড কো.-এর সাধারণ জিজ্ঞাসা পড়ুন</Link></small></div></div>
    <div className="detail-delivery-card"><div className="detail-delivery-title"><Truck size={18}/><span><b>সিলেটের নির্বাচিত এলাকায় ডেলিভারি</b><small>আপনার এলাকার ডেলিভারি চার্জ চেকআউটে দেখানো হবে</small></span></div><p>অর্ডার দেওয়ার আগে সঠিক চার্জ দেখতে চালু ডেলিভারি এলাকা নির্বাচন করুন। অর্ডার নিশ্চিত হলে ট্র্যাক করার জন্য একটি অর্ডার নম্বর পাবেন।</p><div><Link href="/shipping">ডেলিভারির তথ্য</Link><Link href="/returns">অর্ডার সংক্রান্ত সহায়তা</Link></div></div>
   </section>
  </div>
  <div className="mobile-sticky-purchase" aria-label="মেলো অ্যান্ড কো.-তে দ্রুত অর্ডার"><div className="mobile-sticky-price"><small>{stock>0?(stock<5?"LIMITED AVAILABILITY":"READY TO ORDER"):"OUT OF STOCK"}</small><b>{money(Number(product.price))}</b></div><div className="mobile-sticky-actions"><button type="button" className="mobile-sticky-add" disabled={!canBuy} onClick={()=>inBagQty>0?openBag():addToBag()}>{inBagQty>0?"View Bag":"ব্যাগে যোগ করুন"}</button><button type="button" className="mobile-sticky-order" disabled={!canBuy} onClick={buyNow}>এখনই অর্ডার করুন</button></div></div>
  {imageZoomOpen&&selectedImage&&<div className="detail-image-lightbox" role="dialog" aria-modal="true" aria-label="Product photo preview" onClick={()=>setImageZoomOpen(false)}><button type="button" aria-label="Close product photo preview" onClick={()=>setImageZoomOpen(false)}><X size={22}/></button><img src={selectedImage} alt={product.name+" বড় করে দেখানো ছবি"} onClick={event=>event.stopPropagation()}/></div>}
 </main>;
}
