import { Link, useLocation } from "react-router";
import { LayoutDashboard, Package, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

function AdminShell({ title, subtitle, children, rightSlot }) {
  const location = useLocation();

  return (
    <section className="relative h-screen overflow-hidden bg-[#1F1F1F] text-white">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 90% 20%, rgba(255,255,255,0.28), transparent 33%), radial-gradient(circle at 12% 90%, rgba(255,255,255,0.2), transparent 30%)",
        }}
      />

      <div className="relative flex h-full w-full"> 
        <main className="flex h-full min-w-0 flex-1 flex-col overflow-hidden px-5 pt-6 pb-4 lg:px-6">
          <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-3xl font-semibold uppercase tracking-tight">{title}</h1>
              {subtitle ? <p className="mt-1 text-sm text-white/50">{subtitle}</p> : null}
            </div>
            {rightSlot}
          </header>

          <div className="scrollbar-invisible min-h-0 flex-1 overflow-y-auto pr-1">{children}</div>
        </main>
      </div>
    </section>
  );
}

export default AdminShell;
