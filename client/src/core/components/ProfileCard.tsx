type ProfileCardProps = {
  image: string;
  title: string;
  desc: string;
};

export function ProfileCard({ image, title, desc }: ProfileCardProps) {
  return (
    <div className="flex min-h-20 w-full items-start overflow-hidden rounded-xl bg-white shadow-[0_3px_8px_rgba(0,0,0,0.3)]">
      <div className="relative flex size-20 shrink-0 items-end justify-center overflow-hidden bg-(image:--color-brandGradient)">
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className="relative z-10 h-42 w-42 max-w-none object-contain object-bottom-left"
        />
      </div>
      <div className="min-w-0 flex-1 py-2 px-3">
        <h3 className="text-base font-semibold text-texto">{title}</h3>
        <p className="text-sm  text-texto-suave">{desc}</p>
      </div>
    </div>
  );
}
