import { Suspense } from "react";
import { ImprimirCartoes } from "@/components/admin/ImprimirCartoes";

export const metadata = { title: "Imprimir cartões", robots: { index: false, follow: false } };

export default function Pagina() {
  return (
    <Suspense>
      <ImprimirCartoes />
    </Suspense>
  );
}
