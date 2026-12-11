
import Sidebar from "@/components/admin/Sidebar";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import MobileBottomBar from "@/components/layout/MobileBottomBar";

export default function AdminLayout({ children }) {
  return (
    <>
      <Navbar />

      <div className="admin-layout">
        <Sidebar />
        <main className="admin-content">
          {children}
        </main>
      </div>

      <Footer />
      <MobileBottomBar />
    </>
  );
}
