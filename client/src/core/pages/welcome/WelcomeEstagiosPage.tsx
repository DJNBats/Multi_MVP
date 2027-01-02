import { BriefcaseBusiness, Clock3, Search } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button, WelcomeFeature } from '@core/components';
import { WelcomeModulesLayout } from '@core/layouts/WelcomeModulesLayout';
import companyArtwork from '@core/assets/company.png';

export default function WelcomeEstagiosPage() {
  const navigate = useNavigate();

  return (
    <WelcomeModulesLayout
      moduleName="Estágios"
      subtitle="ao módulo de Estágios"
      artwork={companyArtwork}
    >
      <div className='flex flex-col items-center'>

        <ul className=" space-y-4">
          <WelcomeFeature 
            icon={Search} 
            title="Procure a vaga certa" 
            description="Filtre por área, ilha e modalidade." 
          />
          <WelcomeFeature 
            icon={BriefcaseBusiness} 
            title="Candidate-se em minutos" 
            description="Envie a sua candidatura pela plataforma." 
          />
          <WelcomeFeature 
            icon={Clock3} 
            title="Acompanhe cada resposta" 
            description="Veja o estado das suas candidaturas." 
          />
        </ul>
        <div className="mt-8 space-y-3">
          <Button onClick={() => navigate('/estagios')}>
            Ver vagas de estágio
          </Button>
          <Button variant="outline" onClick={() => navigate('/registo?role=EMPRESA')}>
            Sou empresa
          </Button>
        </div>
      </div>
    </WelcomeModulesLayout>
  );
}
