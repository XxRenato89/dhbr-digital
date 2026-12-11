import type { Metadata } from "next";
import EquipoClient from "@/components/EquipoClient";

export const metadata: Metadata = {
  title: "Equipo — DHBR Digital",
  description:
    "Conoce al equipo detrás de DHBR Digital: dirección estratégica, marketing digital y desarrollo tecnológico.",
  alternates: { canonical: "/equipo/" },
};

export default function EquipoPage() {
  return <EquipoClient />;
}
