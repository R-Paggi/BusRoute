import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { useAuth } from "../api/AuthContext";

interface Ticket {
  id: string;
  price: number;
  paymentMethod: "PIX" | "CARTAO";
  status: "PAGO" | "CANCELADO";
  purchasedAt: string;
  line: { code: string; name: string };
}

export default function TicketsPage() {
  const { token } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);

  useEffect(() => {
    if (!token) return;
    apiRequest<Ticket[]>("/tickets", { token }).then(setTickets);
  }, [token]);

  return (
    <div className="page">
      <h1 className="section-title">Minhas passagens</h1>
      <p className="page-subtitle">Histórico das últimas 30 viagens.</p>

      {tickets.length === 0 && <p className="empty-state">Nenhuma passagem comprada ainda.</p>}

      <ul className="ticket-list">
        {tickets.map((ticket) => (
          <li key={ticket.id} className="ticket-card">
            <div>
              <p className="ticket-card__line">
                {ticket.line.code} · {ticket.line.name}
              </p>
              <p className="ticket-card__date">
                {new Date(ticket.purchasedAt).toLocaleString("pt-BR")} · {ticket.paymentMethod}
              </p>
            </div>
            <div className="ticket-card__right">
              <span className="ticket-card__price">R$ {ticket.price.toFixed(2)}</span>
              <span className={`badge badge--${ticket.status === "PAGO" ? "success" : "error"}`}>
                {ticket.status}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
