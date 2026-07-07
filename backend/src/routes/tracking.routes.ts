import { Router } from "express";
import { prisma } from "../config/db";

const router = Router();

// GET /tracking - posição atual (simulada) de todos os ônibus
router.get("/tracking", async (_req, res) => {
  const positions = await prisma.busPosition.findMany({
    include: { line: { select: { code: true, name: true } } },
  });
  return res.json(positions);
});

// GET /tracking/:lineId - posição atual (simulada) de uma linha específica
router.get("/tracking/:lineId", async (req, res) => {
  const { lineId } = req.params;
  const position = await prisma.busPosition.findUnique({
    where: { lineId },
    include: { line: { select: { code: true, name: true } } },
  });

  if (!position) return res.status(404).json({ error: "Posição não encontrada para esta linha." });
  return res.json(position);
});

export default router;
