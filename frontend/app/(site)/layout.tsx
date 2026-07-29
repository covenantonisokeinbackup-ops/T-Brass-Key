import KeyLineProgress from "@/components/KeyLineProgress";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <KeyLineProgress />
      <Navbar />
      <SmoothScrollProvider>
        <main>{children}</main>
      </SmoothScrollProvider>
      <Footer />
    </>
  );
}
