import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./storefront-upgrade.css";
import "./miss-can-cake-redesign.css";
import "./mellow-maximalist.css";
import PwaInstallManager from "../components/PwaInstallManager";
export const viewport: Viewport={width:"device-width",initialScale:1,themeColor:"#3b1b38"};
export const metadata: Metadata={
 title:{default:"Mellow & Co. | A little moment of mellow.",template:"%s | Mellow & Co."},
 applicationName:"Mellow & Co.",
 description:"Discover bottled coffee, matcha and signature desserts from Mellow & Co., thoughtfully made in Sylhet.",
 openGraph:{title:"Mellow & Co.",description:"Bottled coffee, matcha and signature desserts, thoughtfully made in Sylhet.",siteName:"Mellow & Co.",locale:"en_BD",type:"website"},
 icons:{icon:"/mellow-co-app-icon.svg"},robots:{index:true,follow:true}
};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><PwaInstallManager/>{children}</body></html>}
