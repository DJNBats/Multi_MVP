import { useId, type InputHTMLAttributes } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

// Sem label visível, o placeholder serve de nome acessível do campo.
export function Input({ label, className = '', id, ...props }: Props) {
  const idGerado = useId();
  const idCampo = id ?? idGerado;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={idCampo} className="text-sm text-texto-suave">
          {label}
        </label>
      )}
      <div className="flex min-h-12.75 rounded-full border border-marca-clara bg-white transition-[filter] focus-within:brightness-110">
        <input
          id={idCampo}
          aria-label={label ? undefined : props.placeholder}
          className="min-w-0 flex-1 rounded-full bg-transparent px-6 text-base text-marca outline-none"
          {...props}
        />
      </div>
    </div>
  );
}
