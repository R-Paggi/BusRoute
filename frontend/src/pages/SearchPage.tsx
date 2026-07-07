import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

interface Suggestion {
  lineId: string;
  code: string;
  name: string;
  agency: string;
  accessible: boolean;
  price: number;
  boardingStop: string;
  alightingStop: string;
  estimatedMinutes: number;
}

export default function SearchPage() {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [results, setResults] = useState<Suggestion[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        origin,
        destination,
        ...(accessibleOnly ? { accessible: "true" } : {}),
      });
      const data = await apiRequest<{ suggestions: Suggestion[] }>(`/routes/search?${params}`);
      setResults(data.suggestions);
    } catch (err) {
      setError("Não foi possível buscar rotas agora. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <section className="hero">
        <p className="hero__eyebrow">Para onde vamos hoje?</p>
        <h1 className="hero__title">
          Encontre o ônibus certo, <span className="hero__title-accent">sem adivinhação.</span>
        </h1>
        <p className="hero__subtitle">
          Informe a origem e o destino e veja as linhas disponíveis, com tempo estimado de
          viagem.
        </p>

        <form className="search-form" onSubmit={handleSearch}>
          <div className="search-form__field">
            <label htmlFor="origin">Origem</label>
            <input
              id="origin"
              placeholder="Ex: Terminal Central"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              required
            />
          </div>
          <div className="search-form__field">
            <label htmlFor="destination">Destino</label>
            <input
              id="destination"
              placeholder="Ex: Universidade Federal"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              required
            />
          </div>
          <label className="search-form__checkbox">
            <input
              type="checkbox"
              checked={accessibleOnly}
              onChange={(e) => setAccessibleOnly(e.target.checked)}
            />
            Somente veículos adaptados (PCD)
          </label>
          <button className="btn btn--primary btn--block" type="submit" disabled={loading}>
            {loading ? "Buscando..." : "Buscar rotas"}
          </button>
        </form>
        {error && <p className="form-error">{error}</p>}
      </section>

      {results !== null && (
        <section className="results">
          <h2 className="section-title">
            {results.length} {results.length === 1 ? "linha encontrada" : "linhas encontradas"}
          </h2>
          {results.length === 0 && (
            <p className="empty-state">
              Nenhuma linha atende esse trajeto ainda. Tente outro ponto próximo.
            </p>
          )}
          <ul className="line-list">
            {results.map((line) => (
              <li key={line.lineId} className="line-card">
                <div className="line-card__code">{line.code}</div>
                <div className="line-card__body">
                  <p className="line-card__name">{line.name}</p>
                  <p className="line-card__meta">
                    {line.boardingStop} → {line.alightingStop} · {line.agency}
                    {line.accessible && " · ♿ adaptado"}
                  </p>
                </div>
                <div className="line-card__eta">
                  <span className="line-card__eta-value">{line.estimatedMinutes} min</span>
                  <Link className="btn btn--ghost btn--small" to={`/linhas/${line.lineId}`}>
                    Ver horários
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
