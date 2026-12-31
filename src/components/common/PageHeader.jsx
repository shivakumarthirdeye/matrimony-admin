import Button from "../ui/Button";
import { FiPlus, FiDownload, FiRefreshCw } from "react-icons/fi";

const ICON_MAP = {
  plus: FiPlus,
  download: FiDownload,
  refresh: FiRefreshCw,
};

const PageHeader = ({ title, description, actions = [],className }) => {
  return (
    <div className={`mb-6 flex flex-col gap-4 max-sm:mb-4 max-sm:gap-3 md:flex-row md:items-center md:justify-between ${className}`}>
      <div className="min-w-0">
        <h1 className="text-3xl font-bold text-slate-900 max-sm:text-xl">{title}</h1>

        {description && (
          <p className="mt-1 text-sm text-slate-500 max-sm:text-xs">{description}</p>
        )}
      </div>

      {actions.length > 0 && (
        <div className="flex flex-wrap gap-3">
                    {actions.map((action, index) => {
            const Icon = ICON_MAP[action.icon];
            return (
              <Button
                key={index}
                variant={action.variant}
                onClick={action.onClick}
                disabled={action.disabled}
                className="gap-2"
              >
                {Icon ? <Icon size={16} /> : null}
                {action.label}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PageHeader;
