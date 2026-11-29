import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./storefront-upgrade.css";
import "./miss-can-cake-redesign.css";
import PwaInstallManager from "../components/PwaInstallManager";
export const viewport: Viewport={width:"device-width",initialScale:1,themeColor:"#56634f"};
export const metadata: Metadata={
 title:{default:"Mellow & Co. | A little moment of mellow.",template:"%s | Mellow & Co."},
 applicationName:"Mellow & Co.",
 description:"Discover bottled coffee, matcha and signature desserts from Mellow & Co., thoughtfully made in Sylhet.",
 openGraph:{title:"Miss Can Cake",description:"Bottled coffee, matcha latte and Miss Tiramisu, made with care in Sylhet.",siteName:"Miss Can Cake",locale:"en_BD",type:"website"},
 icons:{icon:"/mellow-co-app-icon.svg"},robots:{index:true,follow:true}
};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><PwaInstallManager/>{children}</body></html>}
