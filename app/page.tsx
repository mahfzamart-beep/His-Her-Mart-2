"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import { MapPin, X, Plus, Minus, ArrowRight, Megaphone, CakeSlice, Search, Truck, ShieldCheck, Clock3 } from "lucide-react";

function DessertCupIcon({size=22}:{size?:number}){return <CakeSlice size={size} strokeWidth={1.8} aria-hidden="true"/>}
type Product={id:string;name:string;slug:string;description:string|null;price:number;image_url:string|null;stock_quantity:number;category_id:string;category:{name:string}|null};
type Area={id:string;name:string;delivery_charge:number;is_active:boolean};
type Ad={id:string;title:string;description:string|null;image_url:string;media_type:"image"|"video";button_text:string;target_url:string|null;product_id:string|null;display_order:number;areaIds:string[]};
type Line={product:Product;quantity:number};
const areaBnName=(name:string)=>({"Shibganj":"শিবগঞ্জ","Zindabazar":"জিন্দাবাজার","Bondor Bazar":"বন্দরবাজার","Tilagor":"টিলাগড়","Mirabazar":"মিরাবাজার","Naiorpul":"নায়রপুল","Uposhohor Point":"উপশহর পয়েন্ট","Uposhohor (A-Block)":"উপশহর (এ-ব্লক)","Uposhohor (E-Block)":"উপশহর (ই-ব্লক)","Barudkhana Point":"বারুতখানা পয়েন্ট"}[name]||name);
const adBnText=(value:string)=>({"Cloud Momos now in Zindabazar":"ক্লাউড মোমোস এখন জিন্দাবাজারে","Explore menu":"মেনু দেখুন"}[value]||value);
const productBnDescription=(name:string)=>({"Black Coffee Bottle":"গাঢ় স্বাদের কফি, প্রতিদিনের সতেজ মুহূর্তের জন্য।","Cappuccino Bottle":"কফি ও দুধের মসৃণ স্বাদের ক্যাপুচিনো।","Matcha Latte Bottle":"হালকা মিষ্টি, মসৃণ ম্যাচা লাতে।","Miss Tiramisu":"কফির সুবাসে তৈরি আমাদের বিশেষ তিরামিসু ডেজার্ট।"}[name]||"যত্নে তৈরি, আপনার দিনের ছোট্ট প্রশান্তির মুহূর্তের জন্য।");
const money=(n:number)=>"৳"+Number(n||0).toLocaleString("en-BD");

function MenuProductCard({product,onAdd,onBuyNow}:{product:Product;onAdd:(id:string,delta:number)=>void;onBuyNow:(id:string)=>void}){

 const productLabel=/tiramisu/i.test(product.name)?"বিশেষ ডেজার্ট":"বোতলজাত পানীয়";
 return <article className="cm-card mcc-product-card" key={product.id}>
  <div className="cm-food-photo">{product.image_url ? <img src={product.image_url} alt={({"Black Coffee Bottle":"ব্ল্যাক কফি বোতল","Cappuccino Bottle":"ক্যাপুচিনো বোতল","Matcha Latte Bottle":"ম্যাচা লাতে বোতল","Miss Tiramisu":"মিস তিরামিসু"} as Record<string,string>)[product.name]||"মেলো অ্যান্ড কো.-এর পণ্য"} loading="lazy"/> : <div className={"mcc-photo-fallback "+(/matcha/i.test(product.name)?"is-matcha":/coffee/i.test(product.name)?"is-coffee":"is-dessert")} aria-label={({"Black Coffee Bottle":"ব্ল্যাক কফি বোতল","Cappuccino Bottle":"ক্যাপুচিনো বোতল","Matcha Latte Bottle":"ম্যাচা লাতে বোতল","Miss Tiramisu":"মিস তিরামিসু"} as Record<string,string>)[product.name]||"মেলো অ্যান্ড কো.-এর পণ্য"}><span>{/matcha/i.test(product.name)?"🍵":/coffee/i.test(product.name)?"☕":"🍰"}</span></div>}<small>{productLabel}</small></div>
  <div className="cm-card-body"><h3 className="mcc-product-title"><Link href={"/products/"+encodeURIComponent(product.slug)}>{({"Black Coffee Bottle":"ব্ল্যাক কফি বোতল","Cappuccino Bottle":"ক্যাপুচিনো বোতল","Matcha Latte Bottle":"ম্যাচা লাতে বোতল","Miss Tiramisu":"মিস তিরামিসু"} as Record<string,string>)[product.name]||product.name}</Link></h3><p>{productBnDescription(product.name)}</p><div className="cm-card-foot"><b>{product.price>0?money(product.price):"দাম হালনাগাদ হচ্ছে"}</b><span>যত্নে তৈরি · সীমিত পরিমাণে</span></div><small className="cm-stock-note">{product.price<=0?"দাম নিশ্চিত করা হচ্ছে":product.stock_quantity>0?"এখন পাওয়া যাচ্ছে":"এই মুহূর্তে পাওয়া যাচ্ছে না"}</small><div className="cm-card-actions"><button className="cm-add-button" disabled={product.price<=0||product.stock_quantity<=0} onClick={()=>onAdd(product.id,1)}>ব্যাগে যোগ করুন <Plus size={14}/></button><button className="cm-buy-button" disabled={product.price<=0||product.stock_quantity<=0} onClick={()=>onBuyNow(product.id)}>এখনই অর্ডার করুন <ArrowRight size={14}/></button></div></div>
 </article>;
}

export default function Home(){
 const [products,setProducts]=useState<Product[]>([]);
 const [areas,setAreas]=useState<Area[]>([]);
 const [ads,setAds]=useState<Ad[]>([]);
 const [loading,setLoading]=useState(true);
 const [cart,setCart]=useState<Record<string,number>>({});
 const [cartReady,setCartReady]=useState(false);
 const [cartOpen,setCartOpen]=useState(false);
 const [buyNowProductId,setBuyNowProductId]=useState<string|null>(null);
 const [buyNowQuantity,setBuyNowQuantity]=useState(1);
 const [checkout,setCheckout]=useState(false);
 const [areaId,setAreaId]=useState("");
 const [customerName,setCustomerName]=useState("");
 const [phone,setPhone]=useState("");
 const [email,setEmail]=useState("");
 const [address,setAddress]=useState("");
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [success,setSuccess]=useState("");
 const [trackingOrderNumber,setTrackingOrderNumber]=useState("");
 const [whatsappUrl,setWhatsappUrl]=useState("");
 const [adArea,setAdArea]=useState("");
 const [searchTerm,setSearchTerm]=useState("");

 useEffect(()=>{let cancelled=false;
  const withTimeout=(promise:any)=>Promise.race([promise,new Promise((_,reject)=>setTimeout(()=>reject(new Error("অনুরোধের সময়সীমা শেষ হয়েছে")),12000))]);
  const loadStore=async()=>{
   if(!supabase){setError("দোকানের সঙ্গে সংযোগ পাওয়া যাচ্ছে না। কিছুক্ষণ পর আবার চেষ্টা করুন।");setLoading(false);return;}
   try{
    const [p,a,b]=await Promise.all([
     withTimeout(supabase.from("products").select("id,name,slug,description,price,image_url,stock_quantity,category_id,categories(name)").eq("is_active",true).order("created_at")).catch((error:any)=>({data:null,error})),
     withTimeout(supabase.from("delivery_areas").select("id,name,delivery_charge,is_active").eq("is_active",true).order("sort_order").order("name")).catch((error:any)=>({data:null,error})),
     withTimeout(supabase.from("advertisements").select("id,title,description,image_url,media_type,button_text,target_url,product_id,display_order").eq("is_active",true).order("display_order")).catch((error:any)=>({data:[],error}))
    ]);
    if(cancelled)return;
    if(p.error)setError("মেনুর তথ্য আসতে একটু সময় লাগছে। পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।");
    const loadedProducts=((p.data||[]) as any[]).map((x:any)=>({...x,category:Array.isArray(x.categories)?x.categories[0]:x.categories}));
    const allowedNames = new Set(["Black Coffee Bottle","Cappuccino Bottle","Matcha Latte Bottle","Miss Tiramisu"]);
    const catalog:Product[] = loadedProducts.filter((product:Product)=>allowedNames.has(product.name));
    setProducts(catalog);
    setAreas(a.data||[]);
    const params=new URLSearchParams(window.location.search);
    const requestedProduct=params.get("buyNow");
    if(requestedProduct){
     const found=catalog.find((x:Product)=>x.id===requestedProduct);
     if(found&&Number(found.price)>0&&Number(found.stock_quantity)>0){
      const requestedQty=Math.max(1,Math.min(10,Number(found.stock_quantity),Number(params.get("qty")||1)));
      setBuyNowProductId(found.id);setBuyNowQuantity(requestedQty);setCheckout(true);
     }
    }
    if(params.get("openBox")==="1")setCartOpen(true);
    if(params.has("buyNow")||params.has("openBox"))window.history.replaceState(null,"",window.location.pathname);
    setLoading(false);
    const activeAds=(b.data||[]) as any[];
    if(activeAds.length&&a.data?.length){
     const ids=activeAds.map((x:any)=>x.id);
     const links=await withTimeout(supabase.from("advertisement_delivery_areas").select("advertisement_id,delivery_area_id").in("advertisement_id",ids)).catch(()=>null);
     if(!cancelled&&links&&!links.error){
      const activeAreaIds=new Set((a.data||[]).map((x:any)=>x.id));
      const grouped=new Map<string,string[]>();
      (links.data||[]).forEach((x:any)=>grouped.set(x.advertisement_id,[...(grouped.get(x.advertisement_id)||[]),x.delivery_area_id]));
      setAds(activeAds.filter((x:any)=>(grouped.get(x.id)||[]).some((id:string)=>activeAreaIds.has(id))).map((x:any)=>({...x,areaIds:grouped.get(x.id)||[]})));
     }
    }
   }catch(error){
    if(!cancelled)setError("দোকানের সংযোগ ধীর। অনুগ্রহ করে পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।");
   }finally{if(!cancelled)setLoading(false)}
  };
  loadStore();
  return()=>{cancelled=true}
 },[]);
 useEffect(()=>{try{setCart(JSON.parse(localStorage.getItem("mellow-co-bag-v1")||localStorage.getItem("miss-can-cake-cup-v1")||"{}"))}catch{setCart({})}setCartReady(true)},[]);
 useEffect(()=>{if(cartReady)localStorage.setItem("mellow-co-bag-v1",JSON.stringify(cart))},[cart,cartReady]);
 const matchesSearch=(product:Product)=>product.name.toLowerCase().includes(searchTerm.trim().toLowerCase());
 const dessertProducts=products.filter(p=>/tiramisu/i.test(p.name)).filter(matchesSearch);
 const coffeeProducts=products.filter(p=>/black coffee|cappuccino/i.test(p.name)).filter(matchesSearch);
 const matchaProducts=products.filter(p=>/matcha/i.test(p.name)).filter(matchesSearch);
 const cookedProducts=products;


 const lines:Line[]=buyNowProductId?products.filter(p=>p.id===buyNowProductId).map(product=>({product,quantity:buyNowQuantity})):Object.entries(cart).flatMap(([id,quantity])=>{const product=products.find(p=>p.id===id);return product&&quantity>0?[{product,quantity}]:[]});
 const count=lines.reduce((s,l)=>s+l.quantity,0);
 const subtotal=lines.reduce((s,l)=>s+l.quantity*Number(l.product.price),0);
 const chosenArea=areas.find(a=>a.id===areaId);
 const total=subtotal+Number(chosenArea?.delivery_charge||0);
 const update=(id:string,delta:number)=>setCart(old=>{const next={...old};const q=(next[id]||0)+delta;if(q<=0)delete next[id];else next[id]=Math.min(10,q);return next});
 const buyNow=(id:string)=>{setBuyNowProductId(id);setBuyNowQuantity(1);setCartOpen(false);setError("");setCheckout(true)};
 const placeOrder=async(e:FormEvent)=>{
  e.preventDefault();setError("");
  if(!supabase||!chosenArea||!lines.length)return;
  if(lines.some(l=>l.product.price<=0||l.product.stock_quantity<l.quantity)){setError("কিছু পণ্যের দাম বা মজুত এখনো নিশ্চিত হয়নি। অনুগ্রহ করে আমাদের সঙ্গে যোগাযোগ করুন।");return}
  setBusy(true);
  const {data,error:fnError}=await supabase.functions.invoke("create-guest-order",{body:{
   customer_name:customerName,customer_phone:phone,customer_email:email||null,
   shipping_address:{delivery_area_id:chosenArea.id,delivery_area_name:areaBnName(chosenArea.name),address_line:address,city:"Sylhet"},
   items:lines.map(l=>({product_id:l.product.id,quantity:l.quantity}))
  }}).catch((invokeError:any)=>({data:null,error:invokeError}));
  setBusy(false);
  if(fnError||data?.error){setError(data?.error||fnError?.message||"অর্ডার সম্পন্ন করা যায়নি।");return}
  const order=data?.order;
  if(!order?.order_number){setError("অর্ডার নিশ্চিত করা যায়নি। আবার চেষ্টা করার আগে মেলো অ্যান্ড কো.-এর সঙ্গে যোগাযোগ করুন।");return}
  const itemLines=lines.map(l=>"• "+({"Black Coffee Bottle":"ব্ল্যাক কফি বোতল","Cappuccino Bottle":"ক্যাপুচিনো বোতল","Matcha Latte Bottle":"ম্যাচা লাতে বোতল","Miss Tiramisu":"মিস তিরামিসু"} as Record<string,string>)[l.product.name]+" × "+l.quantity+" = "+money(l.product.price*l.quantity)).join("\n");
  const orderMessage=[
   "নতুন অর্ডার — মেলো অ্যান্ড কো.",
   "অর্ডার নম্বর: "+order.order_number,
   "",
   "ক্রেতার তথ্য",
   "নাম: "+customerName,
   "ফোন: "+phone,
   "ইমেইল: "+(email||"দেওয়া হয়নি"),
   "ডেলিভারি এলাকা: "+areaBnName(chosenArea.name),
   "সম্পূর্ণ ঠিকানা: "+address,
   "",
   "অর্ডারের পণ্যসমূহ",
   itemLines,
   "",
   "পণ্যের মোট: "+money(subtotal),
   "ডেলিভারি: "+money(chosenArea.delivery_charge),
   "সর্বমোট: "+money(order.total),
   "",
   "ক্রেতা মেলো অ্যান্ড কো.-এর ওয়েবসাইটের মাধ্যমে অর্ডার করেছেন।"
  ].join("\n");
  const waUrl="https://wa.me/8801410025287?text="+encodeURIComponent(orderMessage);
  setWhatsappUrl(waUrl);
  setTrackingOrderNumber(order.order_number);
  try {
   const key="mellow-co-orders-v1";
   const previous=JSON.parse(localStorage.getItem(key)||"[]");
   const saved={
    found:true,order_number:order.order_number,created_at:new Date().toISOString(),
    order_status:order.order_status||"pending",payment_status:order.payment_status||"pending",
    payment_method:order.payment_method||"cod",subtotal:Number(order.subtotal??subtotal),
    delivery_charge:Number(order.delivery_charge??chosenArea.delivery_charge),total:Number(order.total),
    free_shipping_applied:false,
    items:lines.map(l=>({product_name:l.product.name,quantity:l.quantity,unit_price:Number(l.product.price),line_total:Number(l.product.price*l.quantity)}))
   };
   const merged=[saved,...(Array.isArray(previous)?previous.filter((x:any)=>x?.order_number!==saved.order_number):[])].slice(0,20);
   localStorage.setItem(key,JSON.stringify(merged));
  } catch(storageError) { console.warn("Could not save this order to local history.",storageError); }
  setSuccess("আপনার অর্ডার "+order.order_number+" গ্রহণ করা হয়েছে। সর্বমোট: "+money(order.total));
  if(buyNowProductId===null)setCart({});setCheckout(false);setCartOpen(false);setBuyNowProductId(null);setBuyNowQuantity(1);
  // Keep the order confirmation visible; WhatsApp is an optional follow-up action.
 };
 return <main className="cm">
  <div className="mellow-top"><span>✿ &nbsp; Free delivery on selected orders in Sylhet</span><div><a href="/track-order">Track Order</a><i>|</i><a href="/my-orders">My Orders</a></div></div>
  <header className="mellow-header"><a className="mellow-brand" href="#home"><span className="mellow-brand-mark">✿</span><span><b>Mellow & Co.</b><small>A little moment of mellow.</small></span></a><nav><a href="#home">Home</a><a href="#coffee">Coffee</a><a href="#matcha">Matcha</a><a href="#cakes">Tiramisu</a><a href="#about">About</a><a href="#faq">Contact</a></nav><div className="mellow-head-actions"><button aria-label="Search menu" onClick={()=>document.querySelector<HTMLInputElement>(".mcc-menu-search input")?.focus()}><Search/></button><button className="mellow-bag" onClick={()=>setCartOpen(true)} aria-label="Open order bag"><DessertCupIcon size={22}/><i>{count}</i></button></div></header>
  <section className="mellow-hero" id="home"><div className="mellow-hero-copy"><span className="mellow-script">A little moment of mellow.</span><h1>Good Coffee.<br/>Better Mood.</h1><p>Premium bottled coffee, creamy tiramisu and refreshing matcha — made for your little everyday moments.</p><div className="mellow-hero-actions"><a className="mellow-primary" href="#collections">♧ &nbsp; Shop Menu <ArrowRight size={16}/></a><a className="mellow-secondary" href="#about">▶ &nbsp; Our Story</a></div><small>Thoughtfully made. Beautifully mellow.</small></div><div className="mellow-hero-visual"><img src="https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=1400&q=90" alt="Iced coffee served in a cozy café" fetchPriority="high"/><div className="mellow-hero-sticker"><span>☕</span><b>Good days<br/>start mellow.</b></div><img className="mellow-owl" src="/mellow-owl.svg" alt="Mellow & Co. owl mascot"/></div></section>
  
  {error&&!checkout&&<div className="mcc-store-alert" role="alert"><span>{error}</span><button type="button" onClick={()=>window.location.reload()}>আবার চেষ্টা করুন</button></div>}
  <section className="mellow-perks"><div><span>✿</span><b>Made with care</b><small>Small batches, thoughtful moments</small></div><div><span>♧</span><b>Freshly prepared</b><small>Every sip, a little joy</small></div><div><span>⌂</span><b>Sylhet delivery</b><small>Selected areas across the city</small></div><div><span>♡</span><b>Here for you</b><small>Friendly customer support</small></div></section>
  <section className="cm-menu mcc-menu" id="collections">
   <div className="cm-section-title"><span>আপনার পছন্দ খুঁজে নিন</span><h2>আপনার ছোট্ট মুহূর্তের জন্য <em>একটু প্রশান্তি।</em></h2><p>মিষ্টি এক টুকরো ডেজার্ট থেকে পছন্দের এক বোতল পানীয়—সবই আছে এখানে।</p></div>
   <div className="mcc-customer-promises"><div><Truck/><span><b>সিলেটে ডেলিভারি</b><small>নির্বাচিত এলাকায়</small></span></div><div><ShieldCheck/><span><b>অর্ডার নিশ্চিতকরণ</b><small>অর্ডার নম্বর দেওয়া হবে</small></span></div><div><Clock3/><span><b>যত্নে সীমিত পরিমাণে তৈরি</b><small>বিশেষ যত্নে প্রস্তুত</small></span></div></div>
   <label className="mcc-menu-search"><Search size={19}/><input type="search" value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} placeholder="কফি, ম্যাচা বা তিরামিসু খুঁজুন…" aria-label="মেনুর পণ্য খুঁজুন"/><span>{products.length}টি পণ্য</span></label>
   <div className="mcc-collection-grid mellow-menu-cards"><a className="mcc-collection mellow-menu-card" href="#coffee"><img src="https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=85" alt="Iced coffee"/><div><span>Freshly bottled</span><h3>Coffee</h3><b>Explore coffee →</b></div></a><a className="mcc-collection mellow-menu-card is-coming" href="#matcha"><img src="https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=900&q=85" alt="Matcha latte"/><div><span>Fresh energy. Naturally.</span><h3>Matcha</h3><b>Coming Soon</b></div></a><a className="mcc-collection mellow-menu-card is-coming" href="#cakes"><img src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85" alt="Tiramisu dessert"/><div><span>Classic dessert. Timeless joy.</span><h3>Tiramisu</h3><b>Coming Soon</b></div></a></div></a>
    <a className="mcc-collection" href="#coffee"><img src="https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=85" alt="বোতলজাত ঠান্ডা কফি"/><div><span>বোতলজাত পানীয়</span><h3>বোতলজাত কফি</h3><b>কফি বেছে নিন →</b></div></a>
    <a className="mcc-collection" href="#matcha"><img src="https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=900&q=85" alt="তাজা ম্যাচা পানীয়"/><div><span>সতেজ ও সবুজ</span><h3>ম্যাচা লাতে</h3><b>ম্যাচার স্বাদ নিন →</b></div></a>
   </div>
   <div className="mcc-products-section" id="cakes"><div className="cm-section-title"><span>যত্নে বেক করা ও স্তরে স্তরে সাজানো</span><h2>কেকের <em>সমাহার</em></h2><p>আমাদের বিশেষ ঠান্ডা তিরামিসু, অল্প পরিমাণে যত্নে তৈরি।</p></div>{loading?<p className="cm-empty">লোড হচ্ছে…</p>:dessertProducts.length===0?<div className="cm-menu-empty">{!searchTerm&&<span className="mcc-coming-soon-label">COMING SOON</span>}<h3>{searchTerm?"আপনার খোঁজের সঙ্গে মেলে এমন ডেজার্ট নেই।":"তিরামিসু আসছে শিগগিরই।"}</h3><p>{searchTerm?"অন্য নামে খুঁজুন অথবা সার্চ মুছে দিন।":"আমাদের বিশেষ তিরামিসু প্রস্তুত হচ্ছে। খুব শিগগিরই পাওয়া যাবে।"}</p></div>:<div className="cm-grid">{dessertProducts.map(p=><MenuProductCard key={p.id} product={p} onAdd={update} onBuyNow={buyNow}/>)}</div>}</div>
   <div className="mcc-products-section" id="coffee"><div className="cm-section-title"><span>ঠান্ডা · বোতলজাত · পান করার জন্য প্রস্তুত</span><h2>বোতলজাত কফির <em>সমাহার</em></h2><p>ক্যাফের দুই জনপ্রিয় কফি, প্রতিদিনের কফির মুহূর্তের জন্য তাজা করে বোতলজাত।</p></div><div className="mcc-feature-image"><img src="https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=1200&q=85" alt="বোতলজাত ঠান্ডা কফি"/><span>আপনার কফির মুহূর্ত, বোতলে বন্দি।</span></div>{loading?<p className="cm-empty">কফি লোড হচ্ছে…</p>:coffeeProducts.length===0?<div className="cm-menu-empty"><h3>{searchTerm?"আপনার খোঁজের সঙ্গে মেলে এমন কফি নেই।":"টাটকা কফি তৈরি হচ্ছে।"}</h3><p>{searchTerm?"অন্য কিছু লিখে খুঁজুন অথবা সার্চ মুছে দিন।":"কফির পণ্য যুক্ত হলে এখানে দেখা যাবে।"}</p></div>:<div className="cm-grid">{coffeeProducts.map(p=><MenuProductCard key={p.id} product={p} onAdd={update} onBuyNow={buyNow}/>)}</div>}</div>
   <div className="mcc-products-section mcc-matcha-section" id="matcha"><div className="cm-section-title"><span>সতেজ সবুজ মুহূর্ত</span><h2>ম্যাচার <em>সমাহার</em></h2><p>হালকা মিষ্টি, মসৃণ ম্যাচা লাতে—তাজা করে প্রস্তুত ও বোতলজাত।</p></div><div className="mcc-feature-image mcc-matcha-feature"><img src="https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=1200&q=85" alt="ম্যাচা পানীয়ের আয়োজন"/><span>একটু সবুজ প্রশান্তি।</span></div>{loading?<p className="cm-empty">ম্যাচা লোড হচ্ছে…</p>:matchaProducts.length===0?<div className="cm-menu-empty">{!searchTerm&&<span className="mcc-coming-soon-label">COMING SOON</span>}<h3>{searchTerm?"আপনার খোঁজের সঙ্গে মেলে এমন ম্যাচা নেই।":"ম্যাচা লাতে আসছে শিগগিরই।"}</h3><p>{searchTerm?"অন্য কিছু লিখে খুঁজুন অথবা সার্চ মুছে দিন।":"আমাদের ম্যাচা লাতে প্রস্তুত হচ্ছে। খুব শিগগিরই পাওয়া যাবে।"}</p></div>:<div className="cm-grid">{matchaProducts.map(p=><MenuProductCard key={p.id} product={p} onAdd={update} onBuyNow={buyNow}/>)}</div>}</div>
  </section>
   <section className="cm-ads" id="offers"><div className="cm-section-title"><span><Megaphone size={15}/> এলাকাভিত্তিক ডেলিভারি ও অফার</span><h2>মেলো অ্যান্ড কো.-কে খুঁজুন <em>আপনার আশেপাশে</em></h2><p>কোথায় ডেলিভারি দিচ্ছি দেখুন, আর উপভোগ করুন আমাদের নতুন অফার, প্রচারণা ও খাবারের ভিডিও।</p></div><div className="cm-service-areas"><div className="cm-service-head"><span>এখন সিলেটে ডেলিভারি চলছে</span><b>{areas.length}টি চালু {areas.length===1?"এলাকা":"এলাকা"}</b></div><div className="cm-area-chips"><button type="button" className={!adArea?"active":""} onClick={()=>setAdArea("")}>সব চালু এলাকা</button>{areas.map(area=><button type="button" key={area.id} className={adArea===area.id?"active":""} onClick={()=>setAdArea(area.id)}><span><MapPin size={13}/>{areaBnName(area.name)}</span><small>ডেলিভারি {money(area.delivery_charge)}</small></button>)}</div>{areas.length===0&&<p className="cm-empty">ডেলিভারি এলাকা চালু হলে এখানে দেখা যাবে।</p>}</div><div className="cm-promo-heading"><span>{adArea?"অফার: "+(areas.find(area=>area.id===adArea)?areaBnName(areas.find(area=>area.id===adArea)!.name):"আপনার এলাকা"):"সর্বশেষ অফার ও ভিডিও"}</span><small>মেলো অ্যান্ড কো. কর্তৃক হালনাগাদ</small></div><div className="cm-ad-grid">{ads.filter(ad=>!adArea||ad.areaIds.includes(adArea)).map(ad=><article className="cm-ad-card" key={ad.id}>{ad.media_type==="video"?<video className="cm-ad-media" src={ad.image_url} controls playsInline preload="metadata" aria-label={adBnText(ad.title)}/>:<img className="cm-ad-media" src={ad.image_url} alt={adBnText(ad.title)}/>}<div><b>{adBnText(ad.title)}</b>{ad.description&&<p>{adBnText(ad.description)}</p>}<a className="cm-ad-cta" href={ad.target_url||"#menu"}>{adBnText(ad.button_text)} <ArrowRight size={14}/></a></div></article>)}</div>{ads.filter(ad=>!adArea||ad.areaIds.includes(adArea)).length===0&&<p className="cm-empty">এই এলাকায় আপাতত কোনো অফার নেই।</p>}</section>
  <section className="cm-about mcc-story" id="about"><div className="mcc-story-photo"><img src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=85" alt="মেলো অ্যান্ড কো.-এর ডেজার্ট"/></div><div className="cm-about-intro"><span className="cm-kicker">আমাদের ছোট্ট দর্শন</span><h2>একটু বিরতি।<br/><em>ভালো লাগার জন্য তৈরি।</em></h2><p>আমরা বিশ্বাস করি, ভালো মুহূর্ত বড় হতে হয় না। পছন্দের ডেজার্ট, এক কাপ ঠান্ডা কফি কিংবা ম্যাচার ছোট্ট বিরতি—মেলো অ্যান্ড কো. প্রতিদিনের এমন মুহূর্তগুলো যত্নে একসঙ্গে নিয়ে আসে।</p><a className="cm-about-link" href="#collections">আপনার মুহূর্ত বেছে নিন <ArrowRight size={16}/></a></div></section>
   <section className="cm-faq" id="faq"><h2>জেনে রাখা <em>ভালো</em></h2><p><b>আমাদের মেনু:</b> ব্ল্যাক কফি বোতল, ক্যাপুচিনো বোতল, ম্যাচা লাতে বোতল ও মিস তিরামিসু।</p><p><b>পণ্যের তথ্য:</b> প্রতিটি পণ্যের কার্ডে বর্তমান দাম দেওয়া আছে। অ্যালার্জি বা পরিবেশনের তথ্য জানতে আমাদের সঙ্গে যোগাযোগ করুন।</p><p><b>ডেলিভারি:</b> বর্তমানে শুধু সিলেট শহরের নির্বাচিত এলাকায় ডেলিভারি চালু আছে।</p><p><b>অর্ডার ট্র্যাকিং:</b> ইতিমধ্যে অর্ডার করেছেন? <a href="/track-order">এখানে অর্ডার ট্র্যাক করুন।</a></p><p><b>সাহায্য দরকার?</b> <a href="https://wa.me/8801410025287" target="_blank" rel="noreferrer">হোয়াটসঅ্যাপে আমাদের টিমের সঙ্গে কথা বলুন।</a></p></section>
  <div className="cm-mobile-dock"><a href="#collections">মেনু দেখুন <ArrowRight size={16}/></a><button onClick={()=>setCartOpen(true)}><DessertCupIcon size={19}/> আপনার অর্ডার <b>{count}</b></button></div>
  <footer className="cm-footer"><a className="cm-logo" href="#"><span>কফি · ম্যাচা · ডেজার্ট</span><b>MELLOW & CO.</b></a><p>একটু প্রশান্তির মুহূর্ত। ☕</p><div className="mcc-footer-links"><a href="#collections">মেনু দেখুন</a><a href="/my-orders">আমার অর্ডার</a><a href="/track-order">অর্ডার ট্র্যাক করুন</a><a href="https://wa.me/8801410025287" target="_blank" rel="noreferrer">হোয়াটসঅ্যাপ সহায়তা</a></div><small>© {new Date().getFullYear()} Mellow & Co. সিলেটে ভালোবাসা দিয়ে তৈরি।</small></footer>
  {cartOpen&&<div className="cm-overlay" onClick={()=>setCartOpen(false)}><aside className="cm-drawer" onClick={e=>e.stopPropagation()}><div className="cm-drawer-head"><h2>আপনার অর্ডার ({count})</h2><button onClick={()=>setCartOpen(false)}><X/></button></div>{!lines.length?<p className="cm-empty">আপনার অর্ডারে এখনো কিছু যোগ হয়নি।</p>:<>{lines.map(l=><div className="cm-line" key={l.product.id}><div><b>{({"Black Coffee Bottle":"ব্ল্যাক কফি বোতল","Cappuccino Bottle":"ক্যাপুচিনো বোতল","Matcha Latte Bottle":"ম্যাচা লাতে বোতল","Miss Tiramisu":"মিস তিরামিসু"} as Record<string,string>)[l.product.name]||l.product.name}</b><small>{l.quantity}টি · {money(l.product.price*l.quantity)}</small></div><div className="cm-qty"><button onClick={()=>update(l.product.id,-1)}><Minus/></button>{l.quantity}<button onClick={()=>update(l.product.id,1)}><Plus/></button></div></div>)}<div className="cm-total"><span>পণ্যের মোট</span><b>{money(subtotal)}</b></div><button className="cm-btn cm-wide" onClick={()=>{setCartOpen(false);setCheckout(true)}}>চেকআউট <ArrowRight/></button></>}</aside></div>}
  {checkout&&<div className="cm-overlay"><form className="cm-checkout" onSubmit={placeOrder}><div className="cm-drawer-head"><h2>ডেলিভারির তথ্য</h2><button type="button" onClick={()=>{setCheckout(false);setBuyNowProductId(null);setBuyNowQuantity(1)}}><X/></button></div><p>আমরা বর্তমানে শুধু সিলেটের নির্বাচিত এলাকায় ডেলিভারি দিই।</p><label>সম্পূর্ণ নাম<input required autoComplete="name" maxLength={80} value={customerName} onChange={e=>setCustomerName(e.target.value)}/></label><label>ফোন নম্বর<input required type="tel" inputMode="tel" autoComplete="tel" maxLength={16} pattern="[0-9+() -]{8,16}" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="01XXXXXXXXX"/></label><label>ইমেইল (ঐচ্ছিক)<input type="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>ডেলিভারি এলাকা<select required value={areaId} onChange={e=>setAreaId(e.target.value)}><option value="">চালু এলাকা নির্বাচন করুন</option>{areas.map(a=><option key={a.id} value={a.id}>{areaBnName(a.name)} — {money(a.delivery_charge)}</option>)}</select></label><label>সম্পূর্ণ ঠিকানা<textarea required minLength={5} maxLength={500} autoComplete="street-address" placeholder="বাড়ি, রোড, পরিচিত স্থান ও এলাকা লিখুন" value={address} onChange={e=>setAddress(e.target.value)}/></label><div className="cm-total"><span>পণ্যের মোট</span><b>{money(subtotal)}</b></div><div className="cm-total"><span>ডেলিভারি</span><b>{chosenArea?money(chosenArea.delivery_charge):"এলাকা নির্বাচন করুন"}</b></div><div className="cm-total"><span>সর্বমোট</span><b>{money(total)}</b></div><div className="cm-checkout-note"><b>পণ্য হাতে পেয়ে</b><span>ডেলিভারিম্যান থাকা অবস্থায় পণ্য পরীক্ষা করে নিন। কোনো পণ্য কম, ভুল বা ক্ষতিগ্রস্ত হলে অর্ডার নম্বরসহ আমাদের সঙ্গে যোগাযোগ করুন।</span><a href="https://wa.me/8801410025287" target="_blank" rel="noreferrer">হোয়াটসঅ্যাপ গ্রাহক সহায়তা</a></div>{error&&<p className="cm-error">{error}</p>}<button className="cm-btn cm-wide" disabled={busy||!chosenArea}>{busy?"অর্ডার দেওয়া হচ্ছে…":"অর্ডার নিশ্চিত করুন · "+money(total)}</button></form></div>}
  {success&&<div className="cm-overlay"><div className="cm-checkout"><div className="cm-drawer-head"><h2>অর্ডার গ্রহণ করা হয়েছে!</h2><button onClick={()=>setSuccess("")}><X/></button></div><p>{success}</p><a className="cm-btn cm-wide" href={"/my-orders?order="+encodeURIComponent(trackingOrderNumber)}>আমার অর্ডার দেখুন <ArrowRight/></a><button className="cm-btn cm-wide" onClick={()=>setSuccess("")}>কেনাকাটা চালিয়ে যান</button><a className="cm-btn cm-wide" href={whatsappUrl||"https://wa.me/8801410025287"} target="_blank" rel="noreferrer">হোয়াটসঅ্যাপে অর্ডার পাঠান</a></div></div>}
 </main>
}
