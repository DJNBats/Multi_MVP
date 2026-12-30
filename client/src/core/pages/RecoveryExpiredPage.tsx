import { TriangleAlert } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '../components';
import {
  RecoveryLayout,
  copyClass,
  linkClass,
} from '../layouts/RecoveryLayout';

export default function RecoveryExpiredPage() {
  const navigate = useNavigate();

  return (
    <RecoveryLayout titulo="Expirou">
      <div
        role="alert"
        className="mb-[18px] flex min-h-[44px] items-center gap-3 rounded-[12px] bg-red-50 px-4 text-[13px] text-red-700"
      >
        <TriangleAlert size={20} className="shrink-0" />
        Esta ligação expirou ou já foi utilizada.
      </div>

      <p className={copyClass}>
        Por segurança, cada ligação é válida durante 1 hora e só pode ser
        utilizada uma vez. Peça uma nova ligação para continuar.
      </p>

      <Button type="button" onClick={() => navigate('/recuperar')}>
        Pedir nova ligação
      </Button>

      <div className="mt-[17px]">
        <button
          type="button"
          onClick={() => navigate('/login')}
          className={linkClass}
        >
          Voltar ao login
        </button>
      </div>
    </RecoveryLayout>
  );
}
