
import "./globals.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { Poppins } from "next/font/google";
import BootstrapClient from "@/lib/bootstrap";
import { Toaster } from "react-hot-toast";
import { Analytics } from "@vercel/analytics/next";
import Provider from "./providers";
import LoadUser from "@/components/auth/LoadUser";
import { LanguageProvider } from "@/context/LanguageContext";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  title: "Telugu Bookstore",
  description: "Islamic Books Online & Offline Store",
  manifest: "/manifest.json",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={poppins.className}>
        <Provider>
          <LanguageProvider>
            <LoadUser />
            <BootstrapClient />

            {children}

            <Toaster
              position="top-right"
              containerStyle={{
                top: "75px",
                right: "20px",
                zIndex: 999999,
              }}
              toastOptions={{
                duration: 2500,
                style: {
                  background: "#404040",
                  color: "#fff",
                  borderRadius: "8px",
                  padding: "12px 16px",
                  fontSize: "14px",
                  zIndex: 999999,
                },
              }}
            />

            <Analytics />
          </LanguageProvider>
        </Provider>
      </body>
    </html>
  );
}
