export function Spinner() {
  return (
    <div className="flex justify-center p-10" role="status" aria-label="A carregar">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-marca-clara border-t-marca" />
    </div>
  );
}
