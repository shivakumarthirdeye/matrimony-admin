const Modal = ({
  open,
  onClose,
  children,
  closeOnBackdropClick = true,
  contentRef,
}) => {
  if (!open) return null;

  return (
    <div
      className="
        fixed inset-0 z-50
        flex items-center justify-center
        bg-black/50 p-4
      "
      onClick={closeOnBackdropClick ? onClose : undefined}
    >
      <div
        ref={contentRef}
        className="
          w-full max-w-md
          max-h-[90vh] overflow-y-auto
          rounded-xl bg-white p-6
        "
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
};

export default Modal;