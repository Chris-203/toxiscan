import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { GoogleAnalytics } from "@next/third-parties/google";
import AppProviders from "./components/AppProviders";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Toxiscan",
  description: "Your ultimate guide to healthy and eco-friendly living",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={inter.className}>
          <AppProviders>{children}</AppProviders>
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID} />
        </body>
      </html>
    </ClerkProvider>
  );
}
