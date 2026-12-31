const PageContainer = ({
  children,
}) => {
  return (
    <div
      className="
      rounded-xl
      p-5
      shadow-sm
    "
    >
      {children}
    </div>
  );
};

export default PageContainer;