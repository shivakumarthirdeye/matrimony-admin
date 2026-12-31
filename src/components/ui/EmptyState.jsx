const EmptyState = ({
  title = "No Data Found",
  description = "There is no data available.",
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <h3 className="text-lg font-semibold">
        {title}
      </h3>

      <p className="mt-2 text-sm text-gray-500">
        {description}
      </p>
    </div>
  );
};

export default EmptyState;