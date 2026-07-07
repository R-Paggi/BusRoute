import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../api/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await register(name, email, password);
      navigate("/");
    } catch {
      setError("Não foi possível criar a conta. O e-mail já pode estar em uso.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page page--narrow">
      <h1 className="section-title">Criar conta</h1>
      <p className="page-subtitle">
        Já tem conta? <Link to="/login">Entrar</Link>
      </p>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label>
          Nome
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label>
          E-mail
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Senha
          <input
            type="password"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <button className="btn btn--primary btn--block" type="submit" disabled={loading}>
          {loading ? "Criando..." : "Criar conta"}
        </button>
        {error && <p className="form-error">{error}</p>}
      </form>
    </div>
  );
}
