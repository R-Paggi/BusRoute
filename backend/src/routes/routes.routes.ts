import { Router } from "express";
import { prisma } from "../config/db";

const router = Router();

// GET /lines - lista todas as linhas (com filtro opcional de acessibilidade - RN08)
router.get("/lines", async (req, res) => {
  const { accessible } = req.query;

  const lines = await prisma.line.findMany({
    where: accessible === "true" ? { accessible: true } : undefined,
    include: { stops: { include: { stop: true }, orderBy: { order: "asc" } } },
  });

  return res.json(lines);
});

// GET /lines/:id - detalhes de uma linha, com paradas e horários (RN02)
router.get("/lines/:id", async (req, res) => {
  const { id } = req.params;

  const line = await prisma.line.findUnique({
    where: { id },
    include: {
      stops: { include: { stop: true }, orderBy: { order: "asc" } },
      schedules: { orderBy: { departureTime: "asc" } },
    },
  });

  if (!line) return res.status(404).json({ error: "Linha não encontrada." });
  return res.json(line);
});

// GET /routes/search?origin=<bairro ou nome do ponto>&destination=<...>&accessible=true
// RN01 - Pesquisa de rotas: sugere linhas que atendem origem e destino, com tempo estimado
router.get("/routes/search", async (req, res) => {
  const { origin, destination, accessible } = req.query as {
    origin?: string;
    destination?: string;
    accessible?: string;
  };

  if (!origin || !destination) {
    return res.status(400).json({ error: "Informe origin e destination." });
  }

  const lines = await prisma.line.findMany({
    where: accessible === "true" ? { accessible: true } : undefined,
    include: { stops: { include: { stop: true }, orderBy: { order: "asc" } } },
  });

  const matchesText = (value: string, query: string) =>
    value.toLowerCase().includes(query.toLowerCase());

  const results = lines
    .map((line) => {
      const stopNames = line.stops.map((ls) => ls.stop);
      const originIndex = stopNames.findIndex(
        (s) => matchesText(s.name, origin) || matchesText(s.neighborhood, origin)
      );
      const destinationIndex = stopNames.findIndex(
        (s) => matchesText(s.name, destination) || matchesText(s.neighborhood, destination)
      );

      // A linha só serve se origem vier antes do destino no itinerário
      if (originIndex === -1 || destinationIndex === -1 || originIndex >= destinationIndex) {
        return null;
      }

      const stopsBetween = destinationIndex - originIndex;
      const estimatedMinutes = stopsBetween * 4 + 5; // heurística simples de tempo estimado

      return {
        lineId: line.id,
        code: line.code,
        name: line.name,
        agency: line.agency,
        accessible: line.accessible,
        price: line.price,
        boardingStop: stopNames[originIndex].name,
        alightingStop: stopNames[destinationIndex].name,
        estimatedMinutes,
      };
    })
    .filter(Boolean)
    .sort((a: any, b: any) => a.estimatedMinutes - b.estimatedMinutes);

  return res.json({ query: { origin, destination }, suggestions: results });
});

export default router;
