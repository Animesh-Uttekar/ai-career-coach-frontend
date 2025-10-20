
import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

interface SelectProps<T = string> {
  value: T;
  onValueChange: (value: T) => void;
  children: React.ReactNode;
}

interface SelectTriggerProps {
  className?: string;
  children: React.ReactNode;
}

interface SelectContentProps {
  children: React.ReactNode;
}

interface SelectItemProps<T = string> {
  value: T;
  children: React.ReactNode;
}

interface SelectValueProps {
  placeholder?: string;
}

export const Select = <T extends string>({
  value,
  onValueChange,
  children,
}: SelectProps<T>) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child as React.ReactElement<any>, {
              isOpen,
              setIsOpen,
              value,
              onValueChange,
              currentValue: value, 
            })
          : child
      )}
    </div>
  );
};

export const SelectTrigger: React.FC<
  SelectTriggerProps & {
    isOpen?: boolean;
    setIsOpen?: (open: boolean) => void;
    value?: string;
    currentValue?: string;
  }
> = ({ className = "", children, isOpen, setIsOpen, currentValue }) => {
  return (
    <button
      onClick={() => setIsOpen?.(!isOpen)}
      className={`inline-flex items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${className}`}
      style={{ color: '#374151' }}>
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child as React.ReactElement<any>, {
              value: currentValue,
            })
          : child
      )}
      <ChevronDown
        className={`w-3 h-3 ml-2 text-secondary-600 transition-transform ${
          isOpen ? "rotate-180" : ""
        }`}
      />
    </button>
  );
};

export const SelectContent: React.FC<
  SelectContentProps & {
    isOpen?: boolean;
    setIsOpen?: (open: boolean) => void;
    onValueChange?: (value: any) => void;
  }
> = ({ children, isOpen, setIsOpen, onValueChange }) => {
  if (!isOpen) return null;

  return (
    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg z-10">
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child as React.ReactElement<any>, {
              setIsOpen,
              onValueChange,
            })
          : child
      )}
    </div>
  );
};

export const SelectItem: React.FC<
  SelectItemProps & {
    setIsOpen?: (open: boolean) => void;
    onValueChange?: (value: any) => void;
  }
> = ({ value, children, setIsOpen, onValueChange }) => {
  return (
    <div
      onClick={() => {
        onValueChange?.(value);
        setIsOpen?.(false);
      }}
      className="px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer">
      {children}
    </div>
  );
};

export const SelectValue: React.FC<SelectValueProps & { value?: string }> = ({
  placeholder,
  value,
}) => {
  
  
  if (value === "relevance") {
    return <span style={{ color: '#374151', fontWeight: '500' }}>Relevance</span>;
  }
  if (value === "date") {
    return <span style={{ color: '#374151', fontWeight: '500' }}>Date</span>;
  }
  return <span style={{ color: '#374151' }}>{placeholder || 'Select...'}</span>;
};
