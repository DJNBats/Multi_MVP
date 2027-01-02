import { Check, Search, SlidersHorizontal } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button, WelcomeFeature } from '@core/components';
import { WelcomeModulesLayout } from '@core/layouts/WelcomeModulesLayout';
import propertyArtwork from '@core/assets/property.png';

export default function WelcomeAlojamentoPage() {
  const navigate = useNavigate();

  return (
    <WelcomeModulesLayout
      moduleName="Alojamento"
      subtitle="ao módulo de Alojamento"
      artwork={propertyArtwork}
    >
      <div className='flex flex-col items-center'>
        <ul className="space-y-4">
          <WelcomeFeature 
            icon={Search} 
            title="Encontre o seu espaço" 
            description="Filtre por tipologia e mobiliário." 
          />
          <WelcomeFeature 
            icon={SlidersHorizontal} 
            title="Compare com calma" 
            description="Preço, área e zona em cada anúncio." 
          />
          <WelcomeFeature 
            icon={Check} 
            title="Mostre interesse" 
            description="Fale diretamente com o proprietário." 
          />
        </ul>
        <div className="mt-8 space-y-3">
          <Button 
            onClick={() => navigate('/alojamento')}
          >
            Ver alojamentos
          </Button>
          <Button 
            variant="outline" 
            onClick={() => navigate('/registo?role=PROPRIETARIO')}
          >
            Sou proprietário
          </Button>
        </div>

      </div>
    </WelcomeModulesLayout>
  );
}
