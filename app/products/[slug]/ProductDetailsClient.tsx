"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag, Plus, Minus, Check, Share2, ZoomIn, X, Truck, MessageCircle } from "lucide-react";
import { supabase } from "../../../lib/supabase";

type Product={id:string;slug:string;name:string;description:string|null;price:number;compare_at_price:number|null;image_url:string|null;images:string[]|null;stock_quantity:number;category?:{name:string}|null};
const money=(n:number)=>new Intl.NumberFormat("en-BD",{style:"currency",currency:"BDT",maximumFractionDigits:0}).format(Number(n||0));
const BAG_KEY="mellow-co-bag-v1";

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
   }catch{if(active)setPurchaseError("Product details could not be loaded. Please refresh and try again")}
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
  if(Number(product.price)<=0){setPurchaseError("This product's price is being confirmed. Please contact our team.");return}
  if(next<=current){setPurchaseError("There is not enough stock for that quantity.");return}
  bag[selectedCartKey]=next;localStorage.setItem(BAG_KEY,JSON.stringify(bag));setInBagQty(next);setPurchaseError("");setAdded(true);
 }
 async function shareProduct(){
  if(!product)return;const url=window.location.href;
  try{
   if(navigator.share){await navigator.share({title:product.name+" | Mellow & Co.",text:"A little moment of mellow.",url});setShareMessage("Ready to share")}
   else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);setShareMessage("Product link copied")}
   else setShareMessage("Copy this page address to share the product");
  }catch(error){if(!(error instanceof DOMException&&error.name==="AbortError"))setShareMessage("Sharing is unavailable right now")}
 }
 function openBag(){window.location.assign("/?openBox=1")}
 function buyNow(){
  if(!product||Number(product.stock_quantity)<=0||Number(product.price)<=0)return;
  const requested=Math.max(1,Math.min(10,Number(product.stock_quantity),qty));
  window.location.assign("/?buyNow="+encodeURIComponent(product.id)+"&qty="+requested);
 }

 if(busy)return <main className="detail-shell"><p>Preparing your Mellow & Co. product details…</p></main>;
 if(!product)return <main className="detail-shell"><p className="eyebrow">MELLOW & CO. · MENU</p><h1>Menu item unavailable</h1><p>This product may be temporarily unavailable or no longer listed.</p><Link className="primary-btn" href="/">Back to the menu <ArrowLeft size={16}/></Link></main>;

 const stock=Number(product.stock_quantity||0),canBuy=stock>0&&Number(product.price)>0;
 const gallery=Array.from(new Set([product.image_url,...(Array.isArray(product.images)?product.images:[])].filter((url):url is string=>typeof url==="string"&&/^https?:\/\//i.test(url)))).slice(0,12);
 const icon=/matcha/i.test(product.name)?"🍵":/coffee|cappuccino/i.test(product.name)?"☕":"🍰";
 const structured={
  "@context":"https://schema.org","@type":"Product",name:product.name,description:product.description||undefined,image:gallery,
  category:product.category?.name||undefined,brand:{"@type":"Brand",name:"Mellow & Co."},
  offers:{"@type":"Offer",priceCurrency:"BDT",price:Number(product.price),availability:stock>0?"https://schema.org/InStock":"https://schema.org/OutOfStock",url:"https://mellowco.vercel.app/products/"+encodeURIComponent(product.slug),itemCondition:"https://schema.org/NewCondition"}
 };

 return <main className="detail-shell">
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,"\\u003c")}}/>
  <header className="detail-top"><Link href="/" className="detail-back"><ArrowLeft size={16}/> Back to menu</Link><div className="detail-top-actions"><button type="button" className="detail-share" onClick={shareProduct}><Share2 size={16}/> Share</button></div></header>
  <div className="detail-grid">
   <div className="detail-gallery"><div className="detail-image">
    {selectedImage?<><img className="mcc-detail-product-image" src={selectedImage} alt={product.name}/><button type="button" className="detail-zoom-trigger" onClick={()=>setImageZoomOpen(true)} aria-label={"Zoom "+product.name+" photo"}><ZoomIn size={18}/></button></>:<div className="mcc-detail-fallback" aria-label={product.name}><span>{icon}</span><b>MELLOW & CO.</b></div>}
   </div>
   {gallery.length>1&&<div className="detail-thumbnails" aria-label="More product photos">{gallery.map((url,index)=><button type="button" key={url} className={selectedImage===url?"detail-thumb active":"detail-thumb"} onClick={()=>setSelectedImage(url)} aria-label={"Show product photo "+(index+1)}><img src={url} alt={product.name+" view "+(index+1)}/></button>)}</div>}</div>
   <section className="detail-copy">
    <p className="eyebrow">{product.category?.name||"MELLOW & CO. MENU"}</p><h1>{product.name}</h1>
    <div className="detail-price">{money(Number(product.price))}{product.compare_at_price&&Number(product.compare_at_price)>Number(product.price)&&<del>{money(Number(product.compare_at_price))}</del>}</div>
    <p className="detail-stock">{stock>0?(stock<5?"Limited availability":"Available now"):"Currently unavailable"}</p>
    <p className="detail-description">{product.description||"Thoughtfully made for a little everyday moment of mellow."}</p>
    <div className="detail-quantity"><span>Quantity</span><div><button type="button" onClick={()=>setQty(v=>Math.max(1,v-1))} disabled={qty<=1}><Minus size={14}/></button><b>{qty}</b><button type="button" onClick={()=>setQty(v=>Math.min(stock,10,v+1))} disabled={qty>=stock||qty>=10}><Plus size={14}/></button></div></div>
    {purchaseError&&<p className="detail-purchase-error" role="alert">{purchaseError}</p>}
    <div className="detail-actions"><button type="button" className="primary-btn" onClick={inBagQty>0?openBag:addToBag} disabled={!canBuy}>{inBagQty>0?"View Your Bag ("+inBagQty+")":"Add to Bag"} {inBagQty>0?<ShoppingBag size={16}/>:<Plus size={16}/>}</button><button type="button" className="order-now-btn" onClick={buyNow} disabled={!canBuy}>Order Now <ArrowRight size={16}/></button></div>
    {added&&<p className="detail-added"><Check size={15}/> Added to Your Bag. <button type="button" onClick={openBag}>View Your Bag</button></p>}
    {shareMessage&&<p className="detail-share-message" role="status">{shareMessage}</p>}
    <a className="product-whatsapp-help" href={"https://wa.me/8801410025287?text="+encodeURIComponent("Hello Mellow & Co., I have a question about "+product.name+": https://mellowco.vercel.app/products/"+product.slug)} target="_blank" rel="noreferrer"><MessageCircle size={15}/> Ask Mellow & Co. on WhatsApp</a>
    <div className="detail-assurance"><div><b>Cash on Delivery</b><small>Pay when your order arrives</small></div><div><b>Selected Sylhet delivery</b><small>Area charge shown at checkout</small></div><div><b>Need help?</b><small><Link href="/faq">Read Mellow & Co. FAQs</Link></small></div></div>
    <div className="detail-delivery-card"><div className="detail-delivery-title"><Truck size={18}/><span><b>Delivery in selected Sylhet areas</b><small>Your area's delivery charge appears at checkout</small></span></div><p>Choose an active delivery area to see the exact fee before placing your order. Your order confirmation includes an order number for tracking.</p><div><Link href="/shipping">Delivery information</Link><Link href="/returns">Order care</Link></div></div>
   </section>
  </div>
  <div className="mobile-sticky-purchase" aria-label="Quick Mellow & Co. order"><div className="mobile-sticky-price"><small>{stock>0?(stock<5?"LIMITED AVAILABILITY":"READY TO ORDER"):"OUT OF STOCK"}</small><b>{money(Number(product.price))}</b></div><div className="mobile-sticky-actions"><button type="button" className="mobile-sticky-add" disabled={!canBuy} onClick={()=>inBagQty>0?openBag():addToBag()}>{inBagQty>0?"View Bag":"Add to Bag"}</button><button type="button" className="mobile-sticky-order" disabled={!canBuy} onClick={buyNow}>Order Now</button></div></div>
  {imageZoomOpen&&selectedImage&&<div className="detail-image-lightbox" role="dialog" aria-modal="true" aria-label="Product photo preview" onClick={()=>setImageZoomOpen(false)}><button type="button" aria-label="Close product photo preview" onClick={()=>setImageZoomOpen(false)}><X size={22}/></button><img src={selectedImage} alt={product.name+" enlarged"} onClick={event=>event.stopPropagation()}/></div>}
 </main>;
}
