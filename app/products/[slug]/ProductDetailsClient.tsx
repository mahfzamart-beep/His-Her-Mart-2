"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag, Plus, Minus, Check, Share2, ZoomIn, MessageCircle } from "lucide-react";
import { supabase } from "../../../lib/supabase";

type Product = { id:string; slug:string; name:string; description:string|null; price:number; image_url:string|null; images:string[]|null; stock_quantity:number };
const CART_KEY="miss-can-cake-cup-v1";
const ALLOWED=new Set(["Black Coffee Bottle","Cappuccino Bottle","Matcha Latte Bottle","Miss Tiramisu"]);
const money=(n:number)=>new Intl.NumberFormat("en-BD",{style:"currency",currency:"BDT",maximumFractionDigits:0}).format(Number(n||0));

export default function ProductDetailsPage({slug}:{slug:string}){
 const [product,setProduct]=useState<Product|null>(null),[busy,setBusy]=useState(true),[qty,setQty]=useState(1),[added,setAdded]=useState(false),[inBag,setInBag]=useState(0),[selectedImage,setSelectedImage]=useState(""),[error,setError]=useState(""),[shareMessage,setShareMessage]=useState(""),[zoom,setZoom]=useState(false);
 useEffect(()=>{let active=true;(async()=>{if(!supabase||!slug){setBusy(false);return}const {data,error}=await supabase.from("products").select("id,slug,name,description,price,image_url,images,stock_quantity").eq("slug",slug).eq("is_active",true).maybeSingle();if(!active)return;if(!error&&data&&ALLOWED.has(data.name)){const p=data as Product;setProduct(p);const gallery=Array.from(new Set([p.image_url,...(Array.isArray(p.images)?p.images:[])].filter((u):u is string=>typeof u==="string"&&/^https?:\/\//i.test(u))));setSelectedImage(gallery[0]||"")}setBusy(false)})();return()=>{active=false}},[slug]);
 useEffect(()=>{if(!product)return;try{const bag=JSON.parse(localStorage.getItem(CART_KEY)||"{}");setInBag(Number(bag[product.id]||0))}catch{setInBag(0)}},[product]);
 const gallery=product?Array.from(new Set([product.image_url,...(Array.isArray(product.images)?product.images:[])].filter((u):u is string=>typeof u==="string"&&/^https?:\/\//i.test(u)))).slice(0,12):[];
 function addToBag(){if(!product)return;let bag:Record<string,number>={};try{bag=JSON.parse(localStorage.getItem(CART_KEY)||"{}")}catch{}const current=Number(bag[product.id]||0),next=Math.min(10,Number(product.stock_quantity),current+qty);if(next<=current){setError("There is not enough stock for this quantity.");return}bag[product.id]=next;localStorage.setItem(CART_KEY,JSON.stringify(bag));setInBag(next);setAdded(true);setError("")}
 function buyNow(){if(!product||product.price<=0||product.stock_quantity<=0)return;window.location.assign("/?buyNow="+encodeURIComponent(product.id)+"&qty="+Math.min(10,Number(product.stock_quantity),qty))}
 async function share(){if(!product)return;try{if(navigator.share)await navigator.share({title:product.name+" | Miss Can Cake",url:window.location.href});else{await navigator.clipboard.writeText(window.location.href);setShareMessage("Product link copied.")}}catch(e){if(!(e instanceof DOMException&&e.name==="AbortError"))setShareMessage("Sharing is unavailable right now.")}}
 if(busy)return <main className="detail-shell"><p>Preparing product details…</p></main>;
 if(!product)return <main className="detail-shell"><p className="eyebrow">MISS CAN CAKE · MENU</p><h1>Product not found</h1><p>This product may be unavailable or no longer listed.</p><Link className="primary-btn" href="/">Back to the menu <ArrowLeft size={16}/></Link></main>;
 const stock=Number(product.stock_quantity||0),canOrder=stock>0&&Number(product.price)>0;
 return <main className="detail-shell">
  <header className="detail-top"><Link href="/" className="detail-back"><ArrowLeft size={16}/> Back to menu</Link><button type="button" className="detail-share" onClick={share}><Share2 size={16}/> Share</button></header>
  <div className="detail-grid">
   <div className="detail-gallery"><div className="detail-image">{selectedImage?<><img src={selectedImage} alt={product.name}/><button type="button" className="detail-zoom-trigger" onClick={()=>setZoom(true)} aria-label="Zoom product image"><ZoomIn size={18}/></button></>:<div className="detail-image-placeholder">Product photo coming soon</div>}</div>{gallery.length>1&&<div className="detail-thumbnails">{gallery.map((url,i)=><button type="button" key={url} className={selectedImage===url?"detail-thumb active":"detail-thumb"} onClick={()=>setSelectedImage(url)} aria-label={"Show product photo "+(i+1)}><img src={url} alt=""/></button>)}</div>}</div>
   <section className="detail-copy"><p className="eyebrow">MISS CAN CAKE · {product.name==="Miss Tiramisu"?"SIGNATURE DESSERT":"BOTTLED DRINK"}</p><h1>{product.name}</h1><div className="detail-price">{product.price>0?money(product.price):"Price being updated"}</div><p className="detail-stock">{stock>0?"Available to order":"Currently unavailable"}</p><p className="detail-description">{product.description||"A little cup of joy from Miss Can Cake, thoughtfully made in Sylhet."}</p>
    <div className="detail-quantity"><span>Quantity</span><div><button type="button" onClick={()=>setQty(v=>Math.max(1,v-1))} disabled={qty<=1}><Minus size={14}/></button><b>{qty}</b><button type="button" onClick={()=>setQty(v=>Math.min(10,stock,v+1))} disabled={qty>=stock||qty>=10}><Plus size={14}/></button></div></div>
    {error&&<p className="detail-purchase-error" role="alert">{error}</p>}<div className="detail-actions"><button className="primary-btn" onClick={addToBag} disabled={!canOrder}>{inBag>0?"Add more to bag":"Add to Bag"} <ShoppingBag size={16}/></button><button className="order-now-btn" onClick={buyNow} disabled={!canOrder}>Order Now <ArrowRight size={16}/></button></div>
    {added&&<p className="detail-added"><Check size={15}/> Added to your bag ({inBag}). <Link href="/">View bag</Link></p>}{shareMessage&&<p className="detail-share-message" role="status">{shareMessage}</p>}
    <a className="product-whatsapp-help" href={"https://wa.me/8801410025287?text="+encodeURIComponent("Hello Miss Can Cake, I have a question about "+product.name)} target="_blank" rel="noreferrer"><MessageCircle size={15}/> Ask us on WhatsApp</a>
    <div className="detail-assurance"><div><b>Cash on Delivery</b><small>Pay the confirmed total when your order arrives.</small></div><div><b>Sylhet delivery</b><small>Available in selected active areas.</small></div><div><b>Need help?</b><small><a href="https://wa.me/8801410025287" target="_blank" rel="noreferrer">Chat with our team</a></small></div></div>
    <div className="detail-delivery-card"><div className="detail-delivery-title"><span><b>Delivery information</b><small>Selected areas of Sylhet City</small></span></div><p>Your delivery charge is calculated from the active area selected at checkout, before you place your order.</p><div><Link href="/shipping">Read delivery details</Link><Link href="/faq">View FAQs</Link></div></div>
   </section>
  </div>
  {zoom&&selectedImage&&<div className="detail-image-lightbox" role="dialog" aria-modal="true" aria-label="Product image preview" onClick={()=>setZoom(false)}><button type="button" aria-label="Close image preview"><span>×</span></button><img src={selectedImage} alt={product.name}/></div>}
 </main>
}
