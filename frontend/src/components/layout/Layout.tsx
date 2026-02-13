import React from "react";

import Sidebar from "../layout/Sidebar";
import Footer from "../layout/Footer";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <section className="min-h-screen bg-white">
      <Sidebar />

      <div className="md:ml-[72px] xl:ml-[244px]">
        <div className="w-full flex">
          <div className="flex-1 flex justify-center">
            <main className="w-full max-w-[630px]">
              <div className="py-4 max-w-[470px] mx-auto">{children}</div>

              <Footer />
            </main>
          </div>
        </div>
      </div>
    </section>
  );
}
