import './globals.css';
import type { Metadata } from 'next';
export const metadata:Metadata={title:'NEXUSPLAY — Digital Gaming Marketplace',description:'Games, top-ups and digital products marketplace'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ar" dir="rtl"><body>{children}</body></html>}
