import { Link, useNavigate } from "react-router";
import { Button, Divider, ProfileCard } from "@core/components";
import { PAPEIS } from "@core/lib/roles";

import estudante from '../assets/student.png'
import empresa from '../assets/company.png'
import proprietario from '../assets/property.png'

export function ProfilePage() {
  const navegar = useNavigate();

  return (
    <main className="relative flex min-h-screen w-full flex-col overflow-hidden bg-white">
      <header className="relative h-54 w-full overflow-hidden md:h-72 md:rounded-b-[48px] md:bg-linear-to-r md:from-[#03ade9] md:to-[#0d52ae]">
        <div className="absolute left-1/2 -top-142 size-190 -translate-x-1/2 rounded-[350px] bg-no-repeat shadow-[inset_0_-6px_6px_rgba(0,0,0,0.15)] bg-[linear-gradient(135deg,#03ade9,#0d52ae)] md:hidden" />
      </header>

      <div className="mx-auto w-full max-w-3xl px-4 md:px-8 md:mt-4">
        <h1 className="bg-(image:--color-brandGradient) bg-clip-text text-4xl font-bold text-transparent md:text-5xl">
          Perfil
        </h1>

        <section className="mt-2 grid grid-cols-1 gap-4">
          <Link
            to={`/registo?role=${PAPEIS.ESTUDANTE}`}
            className="block w-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
          >
            <ProfileCard
              image={estudante}
              title="Estudante"
              desc="Procuro por alojamentos e oportunidades de estágio."
            />
          </Link>
          <Link
            to={`/registo?role=${PAPEIS.EMPRESA}`}
            className="block w-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
          >
            <ProfileCard
              image={empresa}
              title="Empresa"
              desc="Encontre nossos melhores estudantes para colaborar na sua empresa"
            />
          </Link>
          <Link
            to={`/registo?role=${PAPEIS.PROPRIETARIO}`}
            className="block w-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
          >
            <ProfileCard
              image={proprietario}
              title="Proprietário"
              desc="Promova suas ofertas de alojamentos para estudantes."
            />
          </Link>
        </section>

        <footer className="mt-6 flex w-full flex-col items-center">
          <Divider />
          <p className="text-xs text-texto-suave">
            Já tenho uma conta na plataforma!
          </p>
          <div className="mt-4 flex w-full flex-col items-center">
            <Button onClick={() => navegar("/login")}>
              Entrar
            </Button>
            <Link to="/" className="mt-4 text-sm text-marca underline">
              Continuar como visitante
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}
