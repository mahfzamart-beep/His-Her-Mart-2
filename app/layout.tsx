import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./storefront-upgrade.css";
import "./mellow-maximalist.css";
import "./mellow-brutalist-final.css";
import "./mellow-botanical.css";
import PwaInstallManager from "../components/PwaInstallManager";
export const viewport: Viewport={width:"device-width",initialScale:1,themeColor:"#172b43"};
export const metadata: Metadata={
 title:{default:"মেলো অ্যান্ড কো. | একটু প্রশান্তির মুহূর্ত।",template:"%s | Mellow & Co."},
 applicationName:"Mellow & Co.",
 description:"সিলেটে যত্নে তৈরি মেলো অ্যান্ড কো.-এর বোতলজাত কফি, ম্যাচা ও বিশেষ ডেজার্ট উপভোগ করুন।",
 openGraph:{title:"Mellow & Co.",description:"সিলেটে যত্নে তৈরি বোতলজাত কফি, ম্যাচা ও বিশেষ ডেজার্ট।",siteName:"Mellow & Co.",locale:"bn_BD",type:"website"},
 icons:{icon:"/mellow-co-app-icon.svg"},robots:{index:true,follow:true}
};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="bn-BD"><body><PwaInstallManager/>{children}</body></html>}
