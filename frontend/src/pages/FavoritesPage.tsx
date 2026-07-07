import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../api/AuthContext";

interface Favorite {
  id: string;
  line: { id: string; code: string; name: string; agency: string };
}

export default function FavoritesPage() {
  const { token } = useAuth();
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  useEffect(() => {
    if (!token) return;
    apiRequest<Favorite[]>("/favorites", { token }).then(setFavorites);
  }, [token]);

  async function removeFavorite(lineId: string) {
    if (!token) return;
    await apiRequest(`/favorites/${lineId}`, { method: "DELETE", token });
    setFavorites((prev) => prev.filter((f) => f.line.id !== lineId));
  }

  return (
    <div className="page">
      <h1 className="section-title">Linhas favoritas</h1>
      <p className="page-subtitle">Até 10 linhas · alertas de atraso priorizados para elas.</p>

      {favorites.length === 0 && (
        <p className="empty-state">Você ainda não tem linhas favoritas.</p>
      )}

      <ul className="line-list">
        {favorites.map((fav) => (
          <li key={fav.id} className="line-card">
            <div className="line-card__code">{fav.line.code}</div>
            <div className="line-card__body">
              <p className="line-card__name">{fav.line.name}</p>
              <p className="line-card__meta">{fav.line.agency}</p>
            </div>
            <div className="line-card__eta">
              <Link className="btn btn--ghost btn--small" to={`/linhas/${fav.line.id}`}>
                Ver detalhes
              </Link>
              <button className="btn btn--ghost btn--small" onClick={() => removeFavorite(fav.line.id)}>
                Remover
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
