import { Link } from 'react-router';
import {
  RecoveryLayout,
  secondaryClass,
  linkClass,
  copyClass,
} from '../layouts/RecoveryLayout';

export default function RecoverySentPage() {
  return (
    <RecoveryLayout titulo="Enviado!">
      <p className={copyClass}>
        Se existir uma conta associada ao endereço indicado, receberá uma
        ligação para redefinir a palavra-passe. Verifique também a pasta de
        spam.
      </p>

      <div className="mb-[17px] flex min-h-[44px] items-center gap-3 rounded-[12px] bg-blue-50 px-4 text-[13px] text-texto">
        A ligação é válida durante 1 hora e só pode ser utilizada uma vez.
      </div>

      <Link to="/login" className={secondaryClass}>
        Voltar ao login
      </Link>

      <div className="mt-[17px]">
        <Link to="/recuperar" className={linkClass}>
          Não recebeu? Enviar novamente
        </Link>
      </div>
    </RecoveryLayout>
  );
}
