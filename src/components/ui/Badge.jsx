const Badge = ({
  children,
  active = true,
  variant,
}) => {
  const styles = {
    success: "bg-green-100 text-green-700",
    danger: "bg-red-100 text-red-700",
    warning: "bg-yellow-100 text-yellow-700",
    neutral: "bg-gray-100 text-gray-700",
  };

  const colorClass = variant
    ? styles[variant] || styles.neutral
    : active
      ? styles.success
      : styles.danger;

  return (
    <span
      className={`
      rounded-md
      px-3
      py-1
      text-xs
      font-medium

      ${colorClass}
    `}
    >
      {children}
    </span>
  );
};

export default Badge;
