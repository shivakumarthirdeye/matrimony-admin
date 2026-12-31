const colorMap = {
  red: { bg: "bg-red-50", text: "text-red-500" },
  blue: { bg: "bg-blue-50", text: "text-blue-500" },
  green: { bg: "bg-green-50", text: "text-green-500" },
  orange: { bg: "bg-orange-50", text: "text-orange-500" },
  purple: { bg: "bg-purple-50", text: "text-purple-500" },
};

const StatCard = ({ title, value, icon, color = "red" }) => {
  const Icon = icon;
  const { bg, text } = colorMap[color] || colorMap.red;

  return (
    <div
      className="
      rounded-xl
      border
      bg-white
      p-5
      shadow-sm
    "
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h2 className="mt-2 text-3xl font-bold">{value}</h2>
        </div>

        {Icon && (
          <div className={`rounded-lg p-3 ${bg}`}>
            <Icon size={24} className={text} />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;