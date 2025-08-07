import * as React from "react";
import { Input } from "./input";
import { cn } from "@/lib/utils";

export interface PhoneInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value?: string;
  onChange?: (value: string) => void;
}

const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  ({ className, value, onChange, ...props }, ref) => {
    const [localValue, setLocalValue] = React.useState(value || '');

    React.useEffect(() => {
      if (value !== undefined) {
        setLocalValue(value);
      }
    }, [value]);

    const formatPhoneNumber = (input: string) => {
      // Remove all non-digit characters
      const digits = input.replace(/\D/g, '');
      
      // Start with +998 for Uzbekistan
      if (digits.length === 0) return '+998 ';
      
      let formatted = '+998 ';
      const remaining = digits.startsWith('998') ? digits.substring(3) : digits;
      
      if (remaining.length >= 2) {
        formatted += remaining.substring(0, 2) + ' ';
        if (remaining.length >= 5) {
          formatted += remaining.substring(2, 5) + ' ';
          if (remaining.length >= 7) {
            formatted += remaining.substring(5, 7) + ' ';
            if (remaining.length >= 9) {
              formatted += remaining.substring(7, 9);
            } else if (remaining.length > 7) {
              formatted += remaining.substring(7);
            }
          } else if (remaining.length > 5) {
            formatted += remaining.substring(5);
          }
        } else if (remaining.length > 2) {
          formatted += remaining.substring(2);
        }
      } else if (remaining.length > 0) {
        formatted += remaining;
      }
      
      return formatted;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const formatted = formatPhoneNumber(e.target.value);
      setLocalValue(formatted);
      onChange?.(formatted);
    };

    return (
      <Input
        type="tel"
        className={cn(className)}
        value={localValue}
        onChange={handleChange}
        ref={ref}
        {...props}
      />
    );
  }
);

PhoneInput.displayName = "PhoneInput";

export { PhoneInput };
