const variants = {
  primary:
    "bg-red-500 text-white hover:bg-red-600",

  secondary:
    "border bg-white hover:bg-gray-50",

  danger:
    "bg-red-100 text-red-600",

     link:
    "bg-transparent border-none p-0 text-red-500 hover:text-red-600 hover:bg-transparent",
};

const Button = ({
  type,
  children,
  variant = "primary",
  className = "",
  loading = false,
  disabled = false,
  ...props
}) => {
  return (
    <button
      className={`
        inline-flex items-center
        justify-center
        gap-2
        rounded-lg
        px-4
        py-2
        text-sm
        font-medium
        transition
        disabled:cursor-not-allowed
        disabled:opacity-70
        ${variants[variant]}
        ${className}
      `}
      type={type}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
};

export default Button;
