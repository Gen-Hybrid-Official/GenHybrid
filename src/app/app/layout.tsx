import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import "./app.css";

export const metadata: Metadata = {
  title: { default: "Gen Hybrid", template: "%s · Gen Hybrid" },
  description: "Descubre tu gen, enciende los cuatro en La Forja y elige tu carrera híbrida.",
};

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return <AppShell>{children}</AppShell>;
}
