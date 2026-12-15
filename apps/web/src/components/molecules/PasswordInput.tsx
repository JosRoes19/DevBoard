import { forwardRef, useState } from 'react';
import { Input, type InputProps } from '@/components/atoms/Input';
import { useTranslation } from '@/hooks/useTranslation';

export type PasswordInputProps = Omit<InputProps, 'type' | 'rightElement'>;

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(props, ref) {
    const [visible, setVisible] = useState(false);
    const { t } = useTranslation();

    return (
      <Input
        ref={ref}
        type={visible ? 'text' : 'password'}
        rightElement={
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-pressed={visible}
            aria-label={visible ? t.auth.hidePasswordAria : t.auth.showPasswordAria}
            className="text-[11px] font-medium text-[#64748b] transition-colors hover:text-[#94a3b8] focus-visible:text-[#f8fafc] focus-visible:outline-none cursor-pointer"
          >
            {visible ? t.auth.hidePassword : t.auth.showPassword}
          </button>
        }
        {...props}
      />
    );
  },
);
