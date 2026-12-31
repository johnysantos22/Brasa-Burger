import { createFileRoute } from "@tanstack/react-router";

import { CustomerOrderPage } from "@/features/customer/CustomerOrderPage";

export const Route = createFileRoute("/")({
  component: CustomerOrderPage,
  head: () => ({
    meta: [
      { title: "BRASA BURGER — Sabor de verdade!" },
      {
        name: "description",
        content: "Hambúrguer artesanal feito na brasa. Confira o cardápio da BRASA BURGER.",
      },
    ],
  }),
});
