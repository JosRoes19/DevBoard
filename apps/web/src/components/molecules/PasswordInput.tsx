import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Input, type InputProps } from '@/components/atoms/Input';

export type PasswordInputProps = Omit<InputProps, 'type' | 'rightElement'>;

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(props, ref) {
    const [visible, setVisible] = useState(false);

    return (
      <Input
        ref={ref}
        type={visible ? 'text' : 'password'}
        rightElement={
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="text-[#64748b] transition-colors hover:text-[#94a3b8] focus-visible:outline-none focus-visible:text-[#f8fafc] cursor-pointer"
          >
            {visible ? (
              <EyeOff className="size-[16px]" aria-hidden="true" />
            ) : (
              <Eye className="size-[16px]" aria-hidden="true" />
            )}
          </button>
        }
        {...props}
      />
    );
  },
);
