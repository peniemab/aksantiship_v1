import { ScholarshipDetailView } from "@/components/ScholarshipDetailView";
import { getBourseByIdServer } from "@/lib/bourses/repository.server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const scholarship = getBourseByIdServer(decodeURIComponent(id));
  if (!scholarship) {
    return { title: "Bourse introuvable — Aksantiship" };
  }
  return {
    title: `${scholarship.nom} — Aksantiship`,
    description: `Bourse ${scholarship.paysHote} · clôture ${scholarship.dateCloture}`,
  };
}

export default async function OpportuniteDetailPage({ params }: PageProps) {
  const { id } = await params;
  const scholarship = getBourseByIdServer(decodeURIComponent(id));

  if (!scholarship) {
    notFound();
  }

  return <ScholarshipDetailView scholarship={scholarship} />;
}
