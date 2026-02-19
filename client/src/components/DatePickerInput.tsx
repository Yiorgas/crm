import * as React from 'react';
import * as ReactDOM from 'react-dom';
import DatePicker, { registerLocale, DatePickerProps } from 'react-datepicker';
import ru from 'date-fns/locale/ru';
import DynamicIcon from './icons';

// Handle potential module namespace object in case of CJS/ESM interop issues
const ruLocale = (ru as any).default || ru;

// Register the standard Russian locale, it might be used elsewhere.
registerLocale('ru', ruLocale);

// Create and register a custom Russian locale with capitalized month names
// This provides a more robust solution than CSS `text-transform`.
const customRuLocale = {
    ...ruLocale,
    localize: {
        ...((ruLocale as any).localize!),
        month: (n: number, options?: { width?: any; context?: any; }): string => {
            const monthName = (ruLocale as any).localize!.month!(n, options);
            return monthName.charAt(0).toUpperCase() + monthName.slice(1);
        }
    },
};
registerLocale('ru-custom', customRuLocale);


// This custom type alias patches the original DatePickerProps to include popperProps,
// which is supported at runtime but missing from the library's type definitions.
// This allows us to set the popper strategy to 'fixed' for reliable positioning within portals.
type PatchedDatePickerProps = DatePickerProps & {
  popperProps?: {
    strategy?: 'fixed' | 'absolute';
    modifiers?: any[]; // Allow modifiers to be passed
  };
};

interface CustomInputProps {
  value?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  placeholder?: string;
  className?: string;
  readOnly?: boolean;
  ref?: React.Ref<HTMLButtonElement>; // Ref for the button element
}

const CustomDatePickerInputButton = React.forwardRef<HTMLButtonElement, CustomInputProps>(
  ({ value, onClick, placeholder, className }, ref) => (
    <button
      type="button"
      className={`relative w-full text-left ${className}`}
      onClick={onClick}
      ref={ref}
      aria-haspopup="true"
      aria-expanded={false}
    >
      {value || <span className="text-gray-400 dark:text-slate-500">{placeholder}</span>}
    </button>
  )
);
CustomDatePickerInputButton.displayName = 'CustomDatePickerInputButton';


export interface DatePickerInputProps {
  selectedDate?: Date | null | undefined;
  startDate?: Date | null | undefined;
  endDate?: Date | null | undefined;
  selectsRange?: boolean;
  onChange: (date: any, event?: React.SyntheticEvent<any, Event> | undefined) => void;
  placeholderText?: string;
  isClearable?: boolean;
  dateFormat?: string | string[]; // DateFormat can be string or array of strings
  minDate?: Date | null;
  maxDate?: Date | null;
  showMonthYearPicker?: boolean;
  showFullMonthYearPicker?: boolean;
  showYearPicker?: boolean;
  className?: string; // To style the wrapper or the input itself
  inputClassName?: string; // Specifically for the input button
  disabled?: boolean;
  [key: string]: any; // Allow other DatePicker props
}

const DatePickerInput: React.FC<DatePickerInputProps> = ({
  selectedDate,
  startDate,
  endDate,
  onChange,
  selectsRange = false,
  placeholderText = "Выберите дату",
  isClearable = false,
  dateFormat = "dd.MM.yyyy",
  className,
  inputClassName, // Note: this is now deprecated in favor of base styles
  disabled = false,
  ...rest
}) => {
  const datePickerRef = React.useRef<DatePicker>(null);

  const handleClear = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onChange(selectsRange ? [null, null] : null, undefined);
  };

  const effectiveIsClearable = isClearable && (selectedDate || startDate) && !disabled;

  // Base styles for a consistent look with StyledInput
  const baseInputClasses = "w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm text-text-main focus:outline-none focus:ring-1 focus:ring-teal-custom placeholder-gray-400 bg-white shadow-sm transition-colors duration-150 ease-in-out hover:border-gray-400 dark:bg-dark-hover-bg dark:border-dark-border dark:text-dark-text-main dark:placeholder-slate-500 dark:hover:border-slate-500";

  // Add right padding to the input to make space for the icon
  const modifiedInputClassName = `${baseInputClasses} pr-10`;

  const offsetModifier = {
    name: 'offset',
    options: {
      offset: [0, 8],
    },
  };

  const commonProps = {
    onChange,
    dateFormat,
    placeholderText,
    locale: "ru-custom",
    popperContainer: ({ children }: { children: React.ReactNode }) => ReactDOM.createPortal(children, document.body),
    popperClassName: "datepicker-popper",
    customInput: (
      <CustomDatePickerInputButton 
        placeholder={placeholderText} 
        className={modifiedInputClassName}
      />
    ),
    popperPlacement: "bottom-start" as const,
    disabled,
    autoComplete: "off",
    className: "w-full", 
    calendarClassName: "shadow-lg",
    wrapperClassName: "w-full",
    showMonthDropdown: true,
    showYearDropdown: true,
    scrollableYearDropdown: true,
    yearDropdownItemNumber: 15,
    ...rest,
  };

  const popperProps = {
    strategy: "fixed" as const,
    modifiers: [offsetModifier],
  };

  const datePickerProps: PatchedDatePickerProps = selectsRange
    ? {
        ...commonProps,
        popperProps: popperProps,
        startDate,
        endDate,
        selectsRange: true,
      }
    : {
        ...commonProps,
        popperProps: popperProps,
        selected: selectedDate,
      };

  return (
    <div className={`relative date-picker-input-wrapper ${className || ''} w-full`}>
      <DatePicker ref={datePickerRef} {...datePickerProps} />
      <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
        {effectiveIsClearable ? (
            <button
                type="button"
                onClick={handleClear}
                className="cursor-pointer text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                aria-label="Очистить дату"
            >
                <DynamicIcon name="XMarkIcon" className="w-5 h-5" />
            </button>
        ) : (
            <DynamicIcon 
                name="CalendarIcon" 
                className="w-5 h-5 text-gray-400 pointer-events-none" 
            />
        )}
      </div>
    </div>
  );
};

export default DatePickerInput;