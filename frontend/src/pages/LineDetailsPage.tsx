import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../api/AuthContext";

interface LineDetails {
  id: string;
  code: string;
  name: string;
  agency: string;
  accessible: boolean;
  price: number;
  stops: { stop: { id: string; name: string; neighborhood: string } }[];
  schedules: { id: string; direction: string; departureTime: string }[];
}

export default function LineDetailsPage() {
  const { id } = useParams();
  const { token, user } = useAuth();
  const [line, setLine] = useState<LineDetails | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"PIX" | "CARTAO">("PIX");
  const [purchaseStatus, setPurchaseStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [favoriteError, setFavoriteError] = useState("");

  useEffect(() => {
    apiRequest<LineDetails>(`/lines/${id}`).then(setLine);
  }, [id]);

  useEffect(() => {
    if (!token) return;
    apiRequest<{ line: { id: string } }[]>("/favorites", { token }).then((favs) => {
      setIsFavorite(favs.some((f) => f.line.id === id));
    });
  }, [token, id]);

  async function toggleFavorite() {
    if (!token || !id) return;
    setFavoriteError("");
    try {
      if (isFavorite) {
        await apiRequest(`/favorites/${id}`, { method: "DELETE", token });
        setIsFavorite(false);
      } else {
        await apiRequest("/favorites", { method: "POST", token, body: { lineId: id } });
        setIsFavorite(true);
      }
    } catch (err: any) {
      setFavoriteError("Limite de 10 linhas favoritas atingido.");
    }
  }

  async function handlePurchase() {
    if (!token || !id) return;
    setPurchaseStatus("loading");
    try {
      await apiRequest("/tickets", { method: "POST", token, body: { lineId: id, paymentMethod } });
      setPurchaseStatus("done");
    } catch {
      setPurchaseStatus("error");
    }
  }

  if (!line) return <div className="page">Carregando linha...</div>;

  return (
    <div className="page">
      <div className="line-header">
        <div>
          <p className="line-header__code">{line.code}</p>
          <h1 className="section-title">{line.name}</h1>
          <p className="line-header__meta">
            {line.agency} · R$ {line.price.toFixed(2)} {line.accessible && "· ♿ veículo adaptado"}
          </p>
        </div>
        {user && (
          <button className="btn btn--ghost" onClick={toggleFavorite}>
            {isFavorite ? "★ Remover dos favoritos" : "☆ Favoritar"}
          </button>
        )}
      </div>
      {favoriteError && <p className="form-error">{favoriteError}</p>}

      <div className="line-details-grid">
        <section className="panel">
          <h2 className="panel__title">Itinerário</h2>
          <ol className="itinerary">
            {line.stops.map((s) => (
              <li key={s.stop.id}>
                {s.stop.name} <span className="itinerary__neighborhood">— {s.stop.neighborhood}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="panel">
          <h2 className="panel__title">Horários de saída</h2>
          <div className="departure-board">
            {line.schedules.map((s) => (
              <span key={s.id} className="departure-board__time">
                {s.departureTime}
              </span>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2 className="panel__title">Comprar passagem</h2>
          {!user && <p className="empty-state">Entre na sua conta para comprar a passagem.</p>}
          {user && purchaseStatus !== "done" && (
            <>
              <div className="payment-options">
                <label>
                  <input
                    type="radio"
                    checked={paymentMethod === "PIX"}
                    onChange={() => setPaymentMethod("PIX")}
                  />
                  PIX
                </label>
                <label>
                  <input
                    type="radio"
                    checked={paymentMethod === "CARTAO"}
                    onChange={() => setPaymentMethod("CARTAO")}
                  />
                  Cartão
                </label>
              </div>
              <button
                className="btn btn--primary btn--block"
                onClick={handlePurchase}
                disabled={purchaseStatus === "loading"}
              >
                {purchaseStatus === "loading" ? "Processando..." : `Pagar R$ ${line.price.toFixed(2)}`}
              </button>
              {purchaseStatus === "error" && (
                <p className="form-error">Não foi possível concluir o pagamento (simulação).</p>
              )}
            </>
          )}
          {purchaseStatus === "done" && (
            <p className="success-state">Passagem comprada! Veja em "Passagens".</p>
          )}
        </section>
      </div>
    </div>
  );
}
