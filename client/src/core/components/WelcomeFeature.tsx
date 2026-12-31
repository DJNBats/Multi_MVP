import type { LucideIcon } from 'lucide-react';

type WelcomeFeatureProps = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export function WelcomeFeature({ icon: Icon, title, description }: WelcomeFeatureProps) {
  return (
    <li className="flex items-center gap-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sky-100 text-marca">
        <Icon aria-hidden="true" size={21} strokeWidth={2.2} />
      </span>
      <span className="min-w-0">
        <span className="block text-sm leading-5 font-semibold">{title}</span>
        <span className="block text-[13px] leading-5 text-texto-suave">{description}</span>
      </span>
    </li>
  );
}
