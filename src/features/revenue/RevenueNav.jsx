import { NavLink } from "react-router-dom";

const links = [
  ["/revenue", "Overview", true],
  ["/revenue/subscriptions", "Subscriptions"],
  ["/revenue/expired", "Expired Subscriptions"],
  ["/revenue/grants", "Membership Usage"],
];

const RevenueNav = () => (
  <nav className="mb-6 flex gap-2 overflow-x-auto rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
    {links.map(([to, label, end]) => (
      <NavLink
        key={to}
        to={to}
        end={end}
        className={({ isActive }) =>
          `shrink-0 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
            isActive
              ? "bg-red-500 text-white shadow-sm"
              : "text-slate-600 hover:bg-red-50 hover:text-red-600"
          }`
        }
      >
        {label}
      </NavLink>
    ))}
  </nav>
);

export default RevenueNav;
