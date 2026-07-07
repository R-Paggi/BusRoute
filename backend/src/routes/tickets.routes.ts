import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/db";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();
const HISTORY_LIMIT = 30; // RN06 - registro das últimas 30 viagens/passagens

const purchaseSchema = z.object({
  lineId: z.string().uuid(),
  paymentMethod: z.enum(["PIX", "CARTAO"]),
});

// POST /tickets - compra de passagem (RN05)
// Pagamento é simulado (mock): não há integração real com gateway de pagamento.
router.post("/tickets", authMiddleware, async (req: AuthRequest, res) => {
  const parsed = purchaseSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const { lineId, paymentMethod } = parsed.data;

  const line = await prisma.line.findUnique({ where: { id: lineId } });
  if (!line) return res.status(404).json({ error: "Linha não encontrada." });

  // Simulação do processamento do pagamento (gateway mockado)
  const paymentApproved = await mockProcessPayment(paymentMethod, line.price);
  if (!paymentApproved) {
    return res.status(402).json({ error: "Pagamento recusado (simulação)." });
  }

  const ticket = await prisma.ticket.create({
    data: {
      userId: req.userId as string,
      lineId,
      price: line.price,
      paymentMethod,
      status: "PAGO",
    },
    include: { line: true },
  });

  return res.status(201).json(ticket);
});

// GET /tickets - histórico de passagens do usuário (RN06, últimas 30)
router.get("/tickets", authMiddleware, async (req: AuthRequest, res) => {
  const tickets = await prisma.ticket.findMany({
    where: { userId: req.userId },
    include: { line: true },
    orderBy: { purchasedAt: "desc" },
    take: HISTORY_LIMIT,
  });
  return res.json(tickets);
});

async function mockProcessPayment(method: "PIX" | "CARTAO", amount: number): Promise<boolean> {
  // Simula latência de um gateway real (PagSeguro/Stripe) e aprova o pagamento.
  await new Promise((resolve) => setTimeout(resolve, 300));
  return true;
}

export default router;
