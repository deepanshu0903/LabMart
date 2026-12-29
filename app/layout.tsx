import type { Metadata } from "next";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import AppNavigation from "@/components/AppNavigation";
import type {Viewport} from "next";
export const viewport:Viewport={width:"device-width",initialScale:1,viewportFit:"cover",themeColor:"#1555d8"};


export const metadata: Metadata = {
  title: "LabMart – Compare Diagnostic Test Prices",
  description: "Find and compare diagnostic test prices across labs and centers near you.",
  manifest:"/manifest.webmanifest",
  appleWebApp:{capable:true,statusBarStyle:"default",title:"LabMart"},
  icons:{icon:"/icon-192.png",apple:"/icon-192.png"},
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans">
        <AppNavigation/><div id="main-content">{children}</div><footer className="lm-app-footer"><span><span className="lm-brand-lab">Lab</span><span className="lm-brand-mart">Mart</span> · Hyderabad</span><span>Directory data: <a href="https://www.geonames.org/" className="underline">GeoNames</a> and provider listings</span></footer>
      </body>
    </html>
  );
}
