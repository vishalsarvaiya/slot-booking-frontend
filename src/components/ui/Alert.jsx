import { AlertCircleIcon, CheckCircleIcon, InfoIcon, WarningIcon } from '../Icons.jsx';

const icons = {
  error: AlertCircleIcon,
  success: CheckCircleIcon,
  warning: WarningIcon,
  info: InfoIcon,
};

export function Alert({ variant = 'error', className = '', children }) {
  const Icon = icons[variant] || InfoIcon;

  return (
    <div
      className={`alert alert--${variant}${className ? ` ${className}` : ''}`}
      role={variant === 'error' ? 'alert' : 'status'}
    >
      <Icon size={17} className="alert__icon" />
      <div className="alert__content">{children}</div>
    </div>
  );
}
