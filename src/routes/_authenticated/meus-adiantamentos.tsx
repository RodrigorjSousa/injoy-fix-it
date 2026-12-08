import { createFileRoute } from "@tanstack/react-router";
import { MeusAdiantamentos } from "@/components/adiantamentos/meus-adiantamentos";

export const Route = createFileRoute("/_authenticated/meus-adiantamentos")({
  head: () => ({ meta: [{ title: "Meus adiantamentos — INJOY" }, { name: "description", content: "Veja seus adiantamentos e assine os recibos." }] }),
  component: MeusAdiantamentos,
});
