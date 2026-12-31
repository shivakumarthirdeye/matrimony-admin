import { useEffect, useState } from "react";
import Sidebar from "../components/common/Sidebar";
import Header from "../components/common/Header";
import { Outlet, useLocation } from "react-router-dom";

const DashboardLayout = () => {
  // Below lg the sidebar becomes a slide-in drawer; at lg and up it is the
  // same fixed column as before and this state is never used.
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex h-screen overflow-hidden max-lg:h-dvh">
      <Sidebar
        mobileOpen={mobileNavOpen}
        onMobileClose={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header onMenuClick={() => setMobileNavOpen(true)} />

        <main className="min-w-0 flex-1 overflow-y-auto bg-gray-50 p-6 max-sm:px-3 max-sm:py-4 max-lg:sm:p-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
