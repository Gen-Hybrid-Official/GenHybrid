import type { Metadata } from "next";
import { Landing } from "@/components/Landing";

export const metadata: Metadata = {
  title: "Gen Hybrid · Tu siguiente carrera híbrida",
};

export default function Page() {
  return <Landing camino="siguiente" />;
}
