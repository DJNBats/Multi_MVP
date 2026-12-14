// Formatos comuns: moeda (CVE) e datas em pt-PT.
export const formatarCVE = (valor) =>
  new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'CVE', maximumFractionDigits: 0 }).format(valor);

export const formatarData = (data) =>
  new Intl.DateTimeFormat('pt-PT', { dateStyle: 'medium' }).format(new Date(data));
