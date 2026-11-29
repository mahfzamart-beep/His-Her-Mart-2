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
const money=(n:number)=>"৳"+Number(n||0).toLocaleString("en-BD");

function MenuProductCard({product,onAdd,onBuyNow}:{product:Product;onAdd:(id:string,delta:number)=>void;onBuyNow:(id:string)=>void}){

 const productLabel=/tiramisu/i.test(product.name)?"SIGNATURE DESSERT":"BOTTLED DRINK";
 return <article className="cm-card mcc-product-card" key={product.id}>
  <div className="cm-food-photo">{product.image_url ? <img src={product.image_url} alt={product.name} loading="lazy"/> : <div className={"mcc-photo-fallback "+(/matcha/i.test(product.name)?"is-matcha":/coffee/i.test(product.name)?"is-coffee":"is-dessert")} aria-label={product.name}><span>{/matcha/i.test(product.name)?"🍵":/coffee/i.test(product.name)?"☕":"🍰"}</span></div>}<small>{productLabel}</small></div>
  <div className="cm-card-body"><h3 className="mcc-product-title"><Link href={"/products/"+encodeURIComponent(product.slug)}>{product.name}</Link></h3><p>{product.description||"A little moment of mellow from Mellow & Co."}</p><div className="cm-card-foot"><b>{product.price>0?money(product.price):"Price being updated"}</b><span>Handcrafted · small batch</span></div><small className="cm-stock-note">{product.price<=0?"Price being confirmed":product.stock_quantity>0?"Available now":"Currently unavailable"}</small><div className="cm-card-actions"><button className="cm-add-button" disabled={product.price<=0||product.stock_quantity<=0} onClick={()=>onAdd(product.id,1)}>Add to Bag <Plus size={14}/></button><button className="cm-buy-button" disabled={product.price<=0||product.stock_quantity<=0} onClick={()=>onBuyNow(product.id)}>Order Now <ArrowRight size={14}/></button></div></div>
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
 const [whatsappUrl,setWhatsappUrl]=useState("");
 const [adArea,setAdArea]=useState("");
 const [searchTerm,setSearchTerm]=useState("");

 useEffect(()=>{let cancelled=false;
  const withTimeout=(promise:any)=>Promise.race([promise,new Promise((_,reject)=>setTimeout(()=>reject(new Error("Request timed out")),12000))]);
  const loadStore=async()=>{
   if(!supabase){setError("Store connection is unavailable. Please try again shortly.");setLoading(false);return;}
   try{
    const [p,a,b]=await Promise.all([
     withTimeout(supabase.from("products").select("id,name,slug,description,price,image_url,stock_quantity,category_id,categories(name)").eq("is_active",true).order("created_at")).catch((error:any)=>({data:null,error})),
     withTimeout(supabase.from("delivery_areas").select("id,name,delivery_charge,is_active").eq("is_active",true).order("sort_order").order("name")).catch((error:any)=>({data:null,error})),
     withTimeout(supabase.from("advertisements").select("id,title,description,image_url,media_type,button_text,target_url,product_id,display_order").eq("is_active",true).order("display_order")).catch((error:any)=>({data:[],error}))
    ]);
    if(cancelled)return;
    if(p.error)setError("Menu details are taking a little longer to load. Please refresh once or try again.");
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
    if(!cancelled)setError("The store connection is slow right now. Please refresh to try again.");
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
  if(lines.some(l=>l.product.price<=0||l.product.stock_quantity<l.quantity)){setError("Some products still need a confirmed price or stock. Please contact us.");return}
  setBusy(true);
  const {data,error:fnError}=await supabase.functions.invoke("create-guest-order",{body:{
   customer_name:customerName,customer_phone:phone,customer_email:email||null,
   shipping_address:{delivery_area_id:chosenArea.id,delivery_area_name:chosenArea.name,address_line:address,city:"Sylhet"},
   items:lines.map(l=>({product_id:l.product.id,quantity:l.quantity}))
  }}).catch((invokeError:any)=>({data:null,error:invokeError}));
  setBusy(false);
  if(fnError||data?.error){setError(data?.error||fnError?.message||"Order could not be placed.");return}
  const order=data?.order;
  if(!order?.order_number){setError("Order confirmation could not be verified. Please contact Mellow & Co. before trying again.");return}
  const itemLines=lines.map(l=>"• "+l.product.name+" × "+l.quantity+" = "+money(l.product.price*l.quantity)).join("\n");
  const orderMessage=[
   "NEW ORDER — MELLOW & CO.",
   "Order No: "+order.order_number,
   "",
   "CUSTOMER DETAILS",
   "Name: "+customerName,
   "Phone: "+phone,
   "Email: "+(email||"Not provided"),
   "Delivery area: "+chosenArea.name,
   "Full address: "+address,
   "",
   "ORDER ITEMS",
   itemLines,
   "",
   "Subtotal: "+money(subtotal),
   "Delivery: "+money(chosenArea.delivery_charge),
   "TOTAL: "+money(order.total),
   "",
   "Customer placed this order through the Mellow & Co. website."
  ].join("\n");
  const waUrl="https://wa.me/8801410025287?text="+encodeURIComponent(orderMessage);
  setWhatsappUrl(waUrl);
  setSuccess("Your order "+order.order_number+" has been received. Total: "+money(order.total));
  if(buyNowProductId===null)setCart({});setCheckout(false);setCartOpen(false);setBuyNowProductId(null);setBuyNowQuantity(1);
  // Keep the order confirmation visible; WhatsApp is an optional follow-up action.
 };
 return <main className="cm">
  <div className="cm-top" aria-label="Bottled coffee, matcha latte, Tiramisu dessert, Sylhet delivery"><span className="cm-top-label">SMALL BATCH · HANDCRAFTED WITH CARE · SYLHET DELIVERY</span></div>
  <header className="cm-header"><a className="cm-logo" href="#"><span>COFFEE · MATCHA · DESSERTS</span><b>MELLOW & CO.</b></a><nav><a href="#home">Home</a><a href="#cakes">Cakes</a><a href="#coffee">Bottled Coffee</a><a href="#matcha">Matcha</a><a href="#about">About</a><a href="#offers">Offers</a><a href="#faq">FAQ</a><a href="/track-order">Track Order</a></nav><button className="cm-icon" onClick={()=>setCartOpen(true)} aria-label="Open order"><DessertCupIcon size={23}/> <i>{count}</i></button></header>
  <section className="cm-hero mcc-hero" id="home"><div className="cm-hero-copy"><span className="cm-kicker">A LITTLE COFFEE, LOT OF COMFORT</span><h1>Little rituals.<br/><em>Big comfort.</em></h1><p>Slow mornings, soft cake layers, chilled coffee and matcha made to brighten your everyday.</p><div className="cm-hero-actions"><a className="cm-btn" href="#collections">Discover the menu <ArrowRight size={17}/></a><a className="cm-hero-secondary" href="#about">Our story</a></div><small className="mcc-note">Thoughtfully made. Ready to enjoy.</small></div><div className="cm-hero-art mcc-hero-image"><img src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=85" alt="Chocolate cake in a warm boutique café setting" fetchPriority="high"/></div></section>
  
  {error&&!checkout&&<div className="mcc-store-alert" role="alert"><span>{error}</span><button type="button" onClick={()=>window.location.reload()}>Try again</button></div>}
  <section className="cm-trust-strip" aria-label="Shopping highlights"><div><span>☕</span><b>Fresh coffee</b><small>bottled fresh</small></div><div><span>🥛</span><b>Made to sip</b><small>made with care</small></div><div><span>🍵</span><b>Matcha moment</b><small>bottled fresh</small></div><div><span>🍰</span><b>Tiramisu moment</b><small>small-batch dessert</small></div></section>
  <section className="cm-menu mcc-menu" id="collections">
   <div className="cm-section-title"><span>FIND YOUR FAVOURITE</span><h2>Made for your <em>little moments.</em></h2><p>From a sweet slice to a bottle of your new favourite sip.</p></div>
   <div className="mcc-customer-promises"><div><Truck/><span><b>Sylhet delivery</b><small>Selected service areas</small></span></div><div><ShieldCheck/><span><b>Order confirmation</b><small>Order number provided</small></span></div><div><Clock3/><span><b>Small-batch care</b><small>Prepared with attention</small></span></div></div>
   <label className="mcc-menu-search"><Search size={19}/><input type="search" value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} placeholder="Search coffee, matcha or tiramisu…" aria-label="Search menu products"/><span>{products.length} products</span></label>
   <div className="mcc-collection-grid">
    <a className="mcc-collection" href="#cakes"><img src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85" alt="Chocolate cake collection"/><div><span>THE CAKE COLLECTION</span><h3>Tiramisu</h3><b>Explore dessert →</b></div></a>
    <a className="mcc-collection" href="#coffee"><img src="https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=85" alt="Bottled iced coffee collection"/><div><span>THE BOTTLE BAR</span><h3>Bottled Coffee</h3><b>Find your coffee →</b></div></a>
    <a className="mcc-collection" href="#matcha"><img src="https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=900&q=85" alt="Fresh matcha drinks"/><div><span>FRESH & GREEN</span><h3>Matcha Latte</h3><b>Meet your matcha →</b></div></a>
   </div>
   <div className="mcc-products-section" id="cakes"><div className="cm-section-title"><span>BAKED & LAYERED WITH CARE</span><h2>The Cake <em>Collection</em></h2><p>Our signature chilled Tiramisu, made in small batches.</p></div>{loading?<p className="cm-empty">Loading…</p>:dessertProducts.length===0?<div className="cm-menu-empty"><h3>{searchTerm?"No dessert matched your search.":"Sweet treats coming soon."}</h3><p>{searchTerm?"Try a different product name or clear your search.":"Our dessert collection is being prepared."}</p></div>:<div className="cm-grid">{dessertProducts.map(p=><MenuProductCard key={p.id} product={p} onAdd={update} onBuyNow={buyNow}/>)}</div>}</div>
   <div className="mcc-products-section" id="coffee"><div className="cm-section-title"><span>CHILLED · BOTTLED · READY TO SIP</span><h2>The Bottled Coffee <em>Collection</em></h2><p>Two café favourites, freshly prepared and bottled for your everyday coffee moment.</p></div><div className="mcc-feature-image"><img src="https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=1200&q=85" alt="Bottled iced coffee drinks"/><span>YOUR COFFEE MOMENT, BOTTLED.</span></div>{loading?<p className="cm-empty">Loading coffee…</p>:coffeeProducts.length===0?<div className="cm-menu-empty"><h3>{searchTerm?"No coffee matched your search.":"Fresh coffee is brewing."}</h3><p>{searchTerm?"Try a different search or clear the search field.":"Bottled coffee products will appear here when added."}</p></div>:<div className="cm-grid">{coffeeProducts.map(p=><MenuProductCard key={p.id} product={p} onAdd={update} onBuyNow={buyNow}/>)}</div>}</div>
   <div className="mcc-products-section mcc-matcha-section" id="matcha"><div className="cm-section-title"><span>FRESH GREEN MOMENTS</span><h2>The Matcha <em>Collection</em></h2><p>A smooth, lightly sweetened Matcha Latte, freshly prepared and bottled.</p></div><div className="mcc-feature-image mcc-matcha-feature"><img src="https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=1200&q=85" alt="Matcha drinks collection"/><span>A LITTLE GREEN MOMENT.</span></div>{loading?<p className="cm-empty">Loading matcha…</p>:matchaProducts.length===0?<div className="cm-menu-empty"><h3>{searchTerm?"No matcha matched your search.":"Matcha is on its way."}</h3><p>{searchTerm?"Try a different search or clear the search field.":"Bottled matcha will appear here when added."}</p></div>:<div className="cm-grid">{matchaProducts.map(p=><MenuProductCard key={p.id} product={p} onAdd={update} onBuyNow={buyNow}/>)}</div>}</div>
  </section>
   <section className="cm-ads" id="offers"><div className="cm-section-title"><span><Megaphone size={15}/> LOCAL AVAILABILITY & PROMOTIONS</span><h2>Find Mellow & Co. <em>Around You</em></h2><p>Check where we deliver and watch our latest offers, campaigns and food videos.</p></div><div className="cm-service-areas"><div className="cm-service-head"><span>NOW DELIVERING IN SYLHET</span><b>{areas.length} active {areas.length===1?"area":"areas"}</b></div><div className="cm-area-chips"><button type="button" className={!adArea?"active":""} onClick={()=>setAdArea("")}>All available areas</button>{areas.map(area=><button type="button" key={area.id} className={adArea===area.id?"active":""} onClick={()=>setAdArea(area.id)}><span><MapPin size={13}/>{area.name}</span><small>Delivery {money(area.delivery_charge)}</small></button>)}</div>{areas.length===0&&<p className="cm-empty">Delivery locations will appear here as soon as service areas are enabled.</p>}</div><div className="cm-promo-heading"><span>{adArea?"Promotions for "+(areas.find(area=>area.id===adArea)?.name||"your area"):"Latest promotions & videos"}</span><small>Updated by Mellow & Co.</small></div><div className="cm-ad-grid">{ads.filter(ad=>!adArea||ad.areaIds.includes(adArea)).map(ad=><article className="cm-ad-card" key={ad.id}>{ad.media_type==="video"?<video className="cm-ad-media" src={ad.image_url} controls playsInline preload="metadata" aria-label={ad.title}/>:<img className="cm-ad-media" src={ad.image_url} alt={ad.title}/>}<div><b>{ad.title}</b>{ad.description&&<p>{ad.description}</p>}<a className="cm-ad-cta" href={ad.target_url||"#menu"}>{ad.button_text} <ArrowRight size={14}/></a></div></article>)}</div>{ads.filter(ad=>!adArea||ad.areaIds.includes(adArea)).length===0&&<p className="cm-empty">No promotions are currently available in this area yet.</p>}</section>
  <section className="cm-about mcc-story" id="about"><div className="mcc-story-photo"><img src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=85" alt="Dessert table at Mellow & Co."/></div><div className="cm-about-intro"><span className="cm-kicker">OUR LITTLE PHILOSOPHY</span><h2>A little pause.<br/><em>Made to feel good.</em></h2><p>We believe the best moments do not need to be big. A favourite dessert, a chilled coffee, a gentle matcha break. Mellow & Co. brings those everyday rituals together, thoughtfully made for your day.</p><a className="cm-about-link" href="#collections">Find your moment <ArrowRight size={16}/></a></div></section>
   <section className="cm-faq" id="faq"><h2>Good to <em>Know</em></h2><p><b>Our menu:</b> Black Coffee Bottle, Cappuccino Bottle, Matcha Latte Bottle and Miss Tiramisu.</p><p><b>Product details:</b> Prices shown on each product card are the current menu prices. Please contact us if you need allergen or serving information.</p><p><b>Delivery:</b> Currently available only in selected areas of Sylhet City.</p><p><b>Order tracking:</b> Already placed an order? <a href="/track-order">Track your order here.</a></p><p><b>Need help?</b> <a href="https://wa.me/8801410025287" target="_blank" rel="noreferrer">Chat with our team on WhatsApp.</a></p></section>
  <div className="cm-mobile-dock"><a href="#collections">Explore Menu <ArrowRight size={16}/></a><button onClick={()=>setCartOpen(true)}><DessertCupIcon size={19}/> Your Order <b>{count}</b></button></div>
  <footer className="cm-footer"><a className="cm-logo" href="#"><span>COFFEE · MATCHA · DESSERTS</span><b>MELLOW & CO.</b></a><p>A little moment of mellow. ☕</p><div className="mcc-footer-links"><a href="#collections">Explore Menu</a><a href="/track-order">Track Order</a><a href="https://wa.me/8801410025287" target="_blank" rel="noreferrer">WhatsApp Support</a></div><small>© {new Date().getFullYear()} Mellow & Co. Made with love in Sylhet.</small></footer>
  {cartOpen&&<div className="cm-overlay" onClick={()=>setCartOpen(false)}><aside className="cm-drawer" onClick={e=>e.stopPropagation()}><div className="cm-drawer-head"><h2>Your Order ({count})</h2><button onClick={()=>setCartOpen(false)}><X/></button></div>{!lines.length?<p className="cm-empty">Your order is waiting for something sweet.</p>:<>{lines.map(l=><div className="cm-line" key={l.product.id}><div><b>{l.product.name}</b><small>{l.quantity} cup · {money(l.product.price*l.quantity)}</small></div><div className="cm-qty"><button onClick={()=>update(l.product.id,-1)}><Minus/></button>{l.quantity}<button onClick={()=>update(l.product.id,1)}><Plus/></button></div></div>)}<div className="cm-total"><span>Subtotal</span><b>{money(subtotal)}</b></div><button className="cm-btn cm-wide" onClick={()=>{setCartOpen(false);setCheckout(true)}}>Checkout <ArrowRight/></button></>}</aside></div>}
  {checkout&&<div className="cm-overlay"><form className="cm-checkout" onSubmit={placeOrder}><div className="cm-drawer-head"><h2>Delivery Details</h2><button type="button" onClick={()=>{setCheckout(false);setBuyNowProductId(null);setBuyNowQuantity(1)}}><X/></button></div><p>We currently deliver only in selected Sylhet areas.</p><label>Full name<input required autoComplete="name" maxLength={80} value={customerName} onChange={e=>setCustomerName(e.target.value)}/></label><label>Phone number<input required type="tel" inputMode="tel" autoComplete="tel" maxLength={16} pattern="[0-9+() -]{8,16}" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="01XXXXXXXXX"/></label><label>Email (optional)<input type="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Delivery area<select required value={areaId} onChange={e=>setAreaId(e.target.value)}><option value="">Choose an active area</option>{areas.map(a=><option key={a.id} value={a.id}>{a.name} — {money(a.delivery_charge)}</option>)}</select></label><label>Full address<textarea required minLength={5} maxLength={500} autoComplete="street-address" placeholder="House, road, landmark and area" value={address} onChange={e=>setAddress(e.target.value)}/></label><div className="cm-total"><span>Subtotal</span><b>{money(subtotal)}</b></div><div className="cm-total"><span>Delivery</span><b>{chosenArea?money(chosenArea.delivery_charge):"Select area"}</b></div><div className="cm-total"><span>Total</span><b>{money(total)}</b></div><div className="cm-checkout-note"><b>At delivery</b><span>Please check your dessert cups while the delivery person is present. If anything is missing, incorrect or damaged, contact our team with your order number.</span><a href="https://wa.me/8801410025287" target="_blank" rel="noreferrer">WhatsApp customer support</a></div>{error&&<p className="cm-error">{error}</p>}<button className="cm-btn cm-wide" disabled={busy||!chosenArea}>{busy?"Placing order…":"Place Order · "+money(total)}</button></form></div>}
  {success&&<div className="cm-overlay"><div className="cm-checkout"><div className="cm-drawer-head"><h2>Order Received!</h2><button onClick={()=>setSuccess("")}><X/></button></div><p>{success}</p><button className="cm-btn cm-wide" onClick={()=>setSuccess("")}>Continue Shopping</button><a className="cm-btn cm-wide" href={whatsappUrl||"https://wa.me/8801410025287"} target="_blank" rel="noreferrer">Send order to WhatsApp</a></div></div>}
 </main>
}
