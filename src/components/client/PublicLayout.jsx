import { Outlet } from "react-router-dom";
import Header from "../../components/common/Header";

import Footer from "../../components/common/Footer";

export default function PublicLayout() {
  return (
    <>
      <Header />
      <main className="min-h-[80vh]">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}