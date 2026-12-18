import { notFound } from "next/navigation";
import { RACES } from "@/lib/app/data";
import { CarreraView } from "./CarreraView";

export function generateStaticParams() {
  return RACES.map((r) => ({ id: r.id }));
}

export default async function CarreraPage({ params }: PageProps<"/app/batalla/[id]">) {
  const { id } = await params;
  if (!RACES.some((r) => r.id === id)) notFound();
  return <CarreraView id={id} />;
}
