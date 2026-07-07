import { Router } from "express";
import { prisma } from "../config/db";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();
const MAX_FAVORITES = 10; // RN07 - limite de até 10 linhas favoritas

// GET /favorites - lista as linhas favoritas do usuário autenticado
router.get("/favorites", authMiddleware, async (req: AuthRequest, res) => {
  const favorites = await prisma.favorite.findMany({
    where: { userId: req.userId },
    include: { line: true },
  });
  return res.json(favorites);
});

// POST /favorites { lineId } - adiciona uma linha aos favoritos
router.post("/favorites", authMiddleware, async (req: AuthRequest, res) => {
  const { lineId } = req.body;
  if (!lineId) return res.status(400).json({ error: "lineId é obrigatório." });

  const count = await prisma.favorite.count({ where: { userId: req.userId } });
  if (count >= MAX_FAVORITES) {
    return res.status(400).json({ error: `Limite de ${MAX_FAVORITES} linhas favoritas atingido.` });
  }

  const line = await prisma.line.findUnique({ where: { id: lineId } });
  if (!line) return res.status(404).json({ error: "Linha não encontrada." });

  try {
    const favorite = await prisma.favorite.create({
      data: { userId: req.userId as string, lineId },
      include: { line: true },
    });
    return res.status(201).json(favorite);
  } catch {
    return res.status(409).json({ error: "Linha já está nos favoritos." });
  }
});

// DELETE /favorites/:lineId - remove uma linha dos favoritos
router.delete("/favorites/:lineId", authMiddleware, async (req: AuthRequest, res) => {
  const { lineId } = req.params;

  await prisma.favorite.deleteMany({
    where: { userId: req.userId, lineId },
  });

  return res.status(204).send();
});

export default router;
