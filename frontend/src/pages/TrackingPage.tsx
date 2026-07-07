import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

interface Position {
  id: string;
  lineId: string;
  lat: number;
  lng: number;
  updatedAt: string;
  line: { code: string; name: string };
}

const REFRESH_MS = 15_000; // igual ao intervalo de atualização do GPS (RN03)

export default function TrackingPage() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  useEffect(() => {
    let isMounted = true;

    async function fetchPositions() {
      const data = await apiRequest<Position[]>("/tracking");
      if (isMounted) {
        setPositions(data);
        setLastRefresh(new Date());
      }
    }

    fetchPositions();
    const interval = setInterval(fetchPositions, REFRESH_MS);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="page">
      <h1 className="section-title">Rastreamento em tempo real</h1>
      <p className="page-subtitle">
        Posição simulada dos ônibus, atualizada a cada 15 segundos · última atualização{" "}
        {lastRefresh.toLocaleTimeString("pt-BR")}
      </p>

      <div className="map-placeholder">
        {positions.map((pos) => {
          // Projeta lat/lng numa área fixa apenas para visualização ilustrativa
          const left = ((pos.lng + 49.30) / 0.10) * 100;
          const top = ((pos.lat + 25.47) / 0.09) * 100;
          return (
            <div
              key={pos.id}
              className="map-placeholder__bus"
              style={{ left: `${left}%`, top: `${top}%` }}
              title={pos.line.name}
            >
              <span className="map-placeholder__bus-icon">🚌</span>
              <span className="map-placeholder__bus-label">{pos.line.code}</span>
            </div>
          );
        })}
      </div>

      <ul className="tracking-list">
        {positions.map((pos) => (
          <li key={pos.id} className="tracking-list__item">
            <span className="tracking-list__code">{pos.line.code}</span>
            <span>{pos.line.name}</span>
            <span className="tracking-list__coords">
              {pos.lat.toFixed(4)}, {pos.lng.toFixed(4)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
