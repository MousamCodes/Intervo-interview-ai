import type { Metadata } from "next";
import { Mona_Sans, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";
const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const monaSans = Mona_Sans({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});


export const metadata: Metadata = {
  metadataBase: new URL("https://intervo-interview-ai.vercel.app"),
  title: "Intervo",
  description:
    "Practice job interviews with a real-time voice AI. Talk to an AI interviewer, get scored in five categories, and see exactly what to improve.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className= {cn("dark", "font-sans", geist.variable)}>
      <body
        className={`${monaSans.className}  antialiased pattern`}
      >
        {children}
        <Toaster position="bottom-right" richColors/>
      </body>
    </html>
  );
}
