import {Andika} from "next/font/google";
import "./globals.css";
import AuthProvider from "@/app/components/AuthProvider";

// Andika is drawn for people learning to read, so its letters keep the simple
// shapes children are taught: a one-storey "a", a distinct "I", "l" and "1".
const andika = Andika({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-andika",
  display: "swap",
});

export const metadata = {
  title: "Baby Sign Language",
  description: "Baby Sign Language app",
};

export default function RootLayout({children}) {
  return (
    <html lang="en">
    <head>
      <title>Baby Sign Language</title>
      <link rel="manifest" href="/manifest.json"/>
      <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)"/>
      <meta name="theme-color" content="#14110f" media="(prefers-color-scheme: dark)"/>
      <link rel="apple-touch-icon" href="/android-chrome-192x192.png"/>
    </head>
    <body className={`${andika.variable} antialiased`}>
    <AuthProvider>
      {children}
    </AuthProvider>
    </body>
    </html>
  );
}
