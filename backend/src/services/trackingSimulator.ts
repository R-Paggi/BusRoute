import { prisma } from "../config/db";

// Simula o GPS das operadoras: a cada 15 segundos, move cada ônibus um
// pouquinho em direção aleatória perto da sua posição atual.
// Em produção, este serviço seria substituído pela integração real com a
// API de GPS das operadoras (ver RN03 nas regras de negócio).
const UPDATE_INTERVAL_MS = 15_000;
const STEP_DEGREES = 0.0015; // ~150m por atualização

export function startTrackingSimulator() {
  setInterval(async () => {
    try {
      const positions = await prisma.busPosition.findMany();

      await Promise.all(
        positions.map((pos) => {
          const deltaLat = (Math.random() - 0.5) * STEP_DEGREES;
          const deltaLng = (Math.random() - 0.5) * STEP_DEGREES;

          return prisma.busPosition.update({
            where: { id: pos.id },
            data: { lat: pos.lat + deltaLat, lng: pos.lng + deltaLng },
          });
        })
      );
    } catch (err) {
      console.error("Erro ao simular rastreamento:", err);
    }
  }, UPDATE_INTERVAL_MS);

  console.log(`Simulador de rastreamento iniciado (atualiza a cada ${UPDATE_INTERVAL_MS / 1000}s).`);
}
