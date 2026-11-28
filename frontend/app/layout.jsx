import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Background from "@/components/Background";
import Providers from "@/components/Providers";

export const metadata = {
  title: "AgriRent – Rent farm machines near you",
  description: "Agriculture equipment rental: tractors, harvesters, rotavators, sprayers and more.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
      </head>
      <body>
        <Background />
        <Providers>
          <Nav />
          <main className="wrap min-h-[70vh] py-8">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
