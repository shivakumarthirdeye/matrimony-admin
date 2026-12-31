import { useNavigate } from "react-router-dom";

const actions = [
  { label: "Verify Profiles", path: "/pending-verification" },
  { label: "Review Complaints", path: "/complaints" },
  { label: "Manage Membership Plans", path: "/memberships" },
  { label: "View Revenue Reports", path: "/revenue" },
  { label: "Manage Vendors", path: "/vendors" },
];

const QuickActions = () => {
  const navigate = useNavigate();
  return (
    <div className="mt-8">
      <h3 className="mb-3 text-lg font-semibold">Quick Actions</h3>
      <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-5">
        {actions.map((action) => (
          <button
            key={action.path}
            onClick={() => navigate(action.path)}
            className="
              rounded-xl
              border
              bg-white
              p-4
              text-sm
              font-medium
              shadow-sm
              transition
              hover:border-red-300
              hover:text-red-600
            "
          >

       {action.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;