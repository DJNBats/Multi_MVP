import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
}

export function Checkbox({ label, className = '', id, ...props }: Props) {
  const idGerado = useId();
  const idCampo = id ?? idGerado;

  return (
    <div className={`flex items-start gap-2 text-sm text-texto-suave ${className}`}>
      <input id={idCampo} type="checkbox" className="mt-0.5 size-4 shrink-0 accent-marca" {...props} />
      <label htmlFor={idCampo}>{label}</label>
    </div>
  );
}
