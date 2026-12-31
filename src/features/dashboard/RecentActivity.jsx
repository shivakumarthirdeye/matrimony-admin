const dotColor = {
  profile_approved: "bg-green-500",
  profile_rejected: "bg-red-500",
  complaint_resolved: "bg-green-500",
  payment_received: "bg-blue-500",
  new_complaint: "bg-yellow-500",
};

const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  const intervals = [
    { label: "hour", secs: 3600 },
    { label: "minute", secs: 60 },
  ];
  for (const { label, secs } of intervals) {
    const count = Math.floor(seconds / secs);
    if (count >= 1) return `${count} ${label}${count > 1 ? "s" : ""} ago`;
  }
  return "just now";
};
const RecentActivity = ({ activities = [] }) => {
  return (
    <div className="mt-8">
      <h3 className="mb-3 text-lg font-semibold">Recent Activity</h3>
      <div className="rounded-xl border bg-white shadow-sm divide-y">
        {activities.length === 0 && (
          <p className="p-5 text-sm text-gray-400">No recent activity</p>
        )}
        {activities.map((item) => (
          <div key={item._id} className="flex items-start gap-3 p-4">
            <span
              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                dotColor[item.type] || "bg-gray-400"
              }`}
            />
            <div>
              <p className="text-sm font-medium">{item.message}</p>
              <p className="text-xs text-gray-400">{timeAgo(item.createdAt)}</p>
            </div>
          </div>
        ))}
           </div>
    </div>
  );
};

export default RecentActivity;
