/**
 * Root layout component for the entire application
 * Sets up the base HTML structure, fonts, and authentication provider
 */

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Apple devices render the system font (SF Pro); everyone else gets Inter
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Define metadata for the application
export const metadata: Metadata = {
  title: "PAM | Real-time AI Teaching Platform",
  description: "Build your own AI learning companions and learn any topic through natural voice conversations.",
};

// Clerk's sign-in, profile and pricing widgets, styled to match the app
const clerkAppearance = {
  variables: {
    colorPrimary: "#0071e3",
    colorText: "#1d1d1f",
    colorTextSecondary: "#6e6e73",
    colorBackground: "#ffffff",
    colorInputBackground: "#ffffff",
    borderRadius: "12px",
    fontFamily: "inherit",
  },
  elements: {
    card: { boxShadow: "0 1px 2px rgba(0,0,0,0.04), 0 8px 32px rgba(0,0,0,0.08)", border: "none" },
    formButtonPrimary: { borderRadius: "980px", textTransform: "none" as const, fontSize: "15px" },
  },
};

/**
 * Root layout component that wraps all pages
 * Provides authentication context and consistent layout structure
 * @param children - Child components to be rendered within the layout
 * @returns The root layout with authentication and navigation
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
      <html lang="en">
        <body className={`${inter.variable} min-h-screen flex flex-col`}>
        {/* Clerk authentication provider */}
        <ClerkProvider appearance={clerkAppearance} afterSignOutUrl="/">
          <Navbar />
          <div className="flex-1">
            {children}
          </div>
          <Footer />
        </ClerkProvider>
        </body>
      </html>
  );
}
