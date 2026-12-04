import { useState, useEffect } from 'react';
import { login, getItems, getMyLoans, borrowItem, returnLoan } from './api';
import type { Item, Loan } from './types';
import './index.css';

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [email, setEmail] = useState('lea.martin@campus.example');
  const [password, setPassword] = useState('Campus2026!');
  const [items, setItems] = useState<Item[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [page, setPage] = useState<'items' | 'loans'>('items');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!token) return;
    getItems().then(res => setItems(res.data)).catch(() => {});
    getMyLoans(token).then(setLoans).catch(() => {});
  }, [token, page]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = await login(email, password);
      localStorage.setItem('token', data.accessToken);
      setToken(data.accessToken);
      setMsg('');
    } catch { setMsg('Erreur de connexion'); }
  };

  const handleLogout = () => { localStorage.removeItem('token'); setToken(null); };

  const handleBorrow = async (id: number) => {
    try {
      await borrowItem(id, token!);
      setMsg('Emprunt réussi !');
      setPage('items'); // Force reload
    } catch (e: any) { setMsg(e.message); }
  };

  const handleReturn = async (id: number) => {
    try {
      await returnLoan(id, token!);
      setMsg('Objet rendu !');
      setPage('loans');
    } catch (e: any) { setMsg(e.message); }
  };

  if (!token) {
    return (
      <div className="container">
        <h1>Connexion CampusPrêt</h1>
        <form onSubmit={handleLogin}>
          <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
          <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="Mot de passe" />
          <button type="submit">Se connecter</button>
        </form>
        {msg && <p className="error">{msg}</p>}
      </div>
    );
  }

  return (
    <div className="container">
      <header>
        <h1>CampusPrêt</h1>
        <nav>
          <button onClick={() => setPage('items')} className={page === 'items' ? 'active' : ''}>Objets</button>
          <button onClick={() => setPage('loans')} className={page === 'loans' ? 'active' : ''}>Mes Prêts</button>
          <button onClick={handleLogout}>Déconnexion</button>
        </nav>
      </header>

      {msg && <p className="alert">{msg}</p>}

      {page === 'items' && (
        <ul className="grid">
          {items.map(item => (
            <li key={item.id} className="card">
              <h3>{item.name}</h3>
              <p>{item.category}</p>
              <p>{item.available ? 'Disponible' : 'Indisponible'}</p>
              <button disabled={!item.available} onClick={() => handleBorrow(item.id)}>Emprunter</button>
            </li>
          ))}
        </ul>
      )}

      {page === 'loans' && (
        <ul className="list">
          {loans.map(loan => (
            <li key={loan.id}>
              <span>{loan.item.name} (retour le {new Date(loan.dueAt).toLocaleDateString()})</span>
              {!loan.returnedAt && <button onClick={() => handleReturn(loan.id)}>Rendre</button>}
              {loan.returnedAt && <span className="done">Rendu</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}