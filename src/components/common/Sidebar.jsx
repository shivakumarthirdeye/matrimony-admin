import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { FiLogOut, FiX } from "react-icons/fi";
import { SIDEBAR_ITEMS } from "../../constants/sidebar";
import { logout } from "../../features/auth/authSlice";
import { getRecentlyUpdatedCount } from "../../features/userDIrectry/userDirectryService";
import Modal from "../ui/Modal";
import Button from "../ui/Button";

const portalTitleByRole = {
  ADMIN: "Admin Portal",
  RELATIONSHIP_MANAGER: "RM Portal",
  SALES_CONSULTANT: "Sales Portal",
  BUSINESS_ASSOCIATE: "Associate Portal",
};

const Sidebar = ({ mobileOpen = false, onMobileClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const role = user?.role || localStorage.getItem("role");
  const portalTitle = portalTitleByRole[role] || "Staff Portal";

  const menus = SIDEBAR_ITEMS.filter(
    item => item.roles.includes(role)
  );

   const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [recentlyUpdatedCount, setRecentlyUpdatedCount] = useState(0);

  useEffect(() => {
    let ignore = false;

    const fetchCount = () => {
      getRecentlyUpdatedCount()
        .then((count) => {
          if (!ignore) setRecentlyUpdatedCount(count);
        })
        .catch(() => {
          if (!ignore) setRecentlyUpdatedCount(0);
        });
    };

    fetchCount();
    const interval = window.setInterval(fetchCount, 60000);

    return () => {
      ignore = true;
      window.clearInterval(interval);
    };
  }, []);

  const handleConfirmLogout = async () => {
    try {
      await dispatch(logout()).unwrap();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };
  return (
    <>
    {/* Phone/tablet only: dims the page behind the open drawer. */}
    {mobileOpen ? (
      <div
        className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        onClick={onMobileClose}
        aria-hidden="true"
      />
    ) : null}

    <aside
      className={`flex h-screen w-64 flex-none flex-col overflow-hidden border-r bg-white max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:h-dvh max-lg:w-[min(18rem,85vw)] max-lg:shadow-2xl max-lg:transition-transform max-lg:duration-200 ${
        mobileOpen ? "" : "max-lg:-translate-x-full"
      }`}
    >
      <div className="flex flex-none items-center justify-between gap-3 p-6 max-lg:px-5 max-lg:py-4">
        <h2 className="text-xl font-bold text-red-500">
          {portalTitle}
        </h2>

        <button
          type="button"
          onClick={onMobileClose}
          aria-label="Close menu"
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
        >
          <FiX size={20} />
        </button>
      </div>

      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-6">
                {menus.map(item => {
          const isImageIcon = typeof item.icon === "string";
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onMobileClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm
                ${
                  isActive
                    ? "bg-red-50 text-red-500"
                    : "text-gray-700"
                }`
              }
            >
              {isImageIcon ? (
                <img src={Icon} alt="" className="h-5 w-5" />
              ) : (
                <Icon size={20} />
              )}

              <span className="flex-1">{item.label}</span>

              {item.path === "/user-directory" && recentlyUpdatedCount > 0 ? (
                <span className="rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-semibold text-white">
                  {recentlyUpdatedCount}
                </span>
              ) : null}
            </NavLink>
          );
        })}
            </nav>

            <div className="flex-none border-t p-3">
        <button
          type="button"
          onClick={() => {
            onMobileClose?.();
            setShowLogoutModal(true);
          }}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-gray-700 hover:bg-red-50 hover:text-red-500"
        >
          <FiLogOut size={20} />
          Logout
        </button>
      </div>

    </aside>

    {showLogoutModal && (
      <Modal open={showLogoutModal} onClose={() => setShowLogoutModal(false)}>
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Confirm Logout</h2>

          <p className="text-gray-600">Are you sure you want to log out?</p>

          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowLogoutModal(false)}>
              Cancel
            </Button>

            <Button variant="danger" onClick={handleConfirmLogout}>
              Logout
            </Button>
          </div>
        </div>
      </Modal>
    )}
    </>
  );
};

export default Sidebar;
