import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import ProductDetailsClient from "./ProductDetailsClient";

const SITE_URL="https://misscancake.vercel.app";
const ALLOWED=["Black Coffee Bottle","Cappuccino Bottle","Matcha Latte Bottle","Miss Tiramisu"];
type PageProps={params:Promise<{slug:string}>};
async function getProduct(slug:string){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key||!slug)return null;
 const client=createClient(url,key);
 const {data,error}=await client.from("products").select("name,description,image_url").eq("slug",slug).eq("is_active",true).maybeSingle();
 if(error||!data||!ALLOWED.includes(data.name))return null;
 return data;
}
export async function generateMetadata({params}:PageProps):Promise<Metadata>{
 const {slug}=await params,product=await getProduct(slug);
 if(!product)return {title:"Product not found",robots:{index:false,follow:true}};
 const description=(product.description||product.name+" from Miss Can Cake, thoughtfully made in Sylhet.").slice(0,160);
 const image=product.image_url&&/^https?:\/\//i.test(product.image_url)?product.image_url:undefined;
 const canonical=SITE_URL+"/products/"+encodeURIComponent(slug);
 return {title:product.name,description,alternates:{canonical},openGraph:{title:product.name,description,url:canonical,siteName:"Miss Can Cake",locale:"en_BD",type:"website",...(image?{images:[{url:image,alt:product.name}]}:{})}};
}
export default async function ProductPage({params}:PageProps){const {slug}=await params;return <ProductDetailsClient slug={slug}/>;}
