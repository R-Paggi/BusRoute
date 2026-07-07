import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../api/AuthContext";

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <Link to="/" className="navbar__brand">
        <span className="navbar__brand-mark">●</span> BusRoute
      </Link>
      <nav className="navbar__links">
        <Link to="/">Buscar rota</Link>
        <Link to="/rastreamento">Rastreamento</Link>
        {user && <Link to="/favoritos">Favoritos</Link>}
        {user && <Link to="/passagens">Passagens</Link>}
      </nav>
      <div className="navbar__auth">
        {user ? (
          <>
            <span className="navbar__user">Olá, {user.name.split(" ")[0]}</span>
            <button className="btn btn--ghost" onClick={handleLogout}>
              Sair
            </button>
          </>
        ) : (
          <>
            <Link className="btn btn--ghost" to="/login">
              Entrar
            </Link>
            <Link className="btn btn--primary" to="/cadastro">
              Criar conta
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
