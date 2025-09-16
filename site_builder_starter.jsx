import React, { useState, useEffect } from "react";

// Single-file React starter app (TailwindCSS utility classes assumed available).
// Features:
// - Register / Login (demo using localStorage)
// - Profile & Preferences (select site types/topics)
// - Dashboard with suggested templates & links
// - "Email notifications" subscription form (sends mailto as a fallback)
//
// NOTE (production): replace localStorage auth with a real backend (Node/Express + JWT)
// and replace the mailto fallback with a transactional email provider (SendGrid, Mailgun, SES).

export default function App() {
  const [route, setRoute] = useState("/home");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("sb_current_user");
    if (saved) setUser(JSON.parse(saved));
  }, []);

  function navigate(path) {
    setRoute(path);
  }

  function logout() {
    localStorage.removeItem("sb_current_user");
    setUser(null);
    navigate("/home");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-white shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">SiteBuilder Helper</h1>
          <nav className="flex items-center gap-3">
            <button className="px-3 py-2 rounded hover:bg-slate-100" onClick={() => navigate("/home")}>Home</button>
            <button className="px-3 py-2 rounded hover:bg-slate-100" onClick={() => navigate("/templates")}>Templates</button>
            {user ? (
              <>
                <button className="px-3 py-2 rounded hover:bg-slate-100" onClick={() => navigate("/dashboard")}>Dashboard</button>
                <button className="px-3 py-2 rounded bg-indigo-600 text-white" onClick={logout}>Logout</button>
              </>
            ) : (
              <>
                <button className="px-3 py-2 rounded" onClick={() => navigate("/register")}>Register</button>
                <button className="px-3 py-2 rounded bg-indigo-600 text-white" onClick={() => navigate("/login")}>Login</button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        {route === "/home" && <Home onNavigate={navigate} />}
        {route === "/templates" && <Templates onNavigate={navigate} />}
        {route === "/register" && <Register onRegister={(u) => { setUser(u); localStorage.setItem('sb_current_user', JSON.stringify(u)); navigate('/dashboard'); }} />}
        {route === "/login" && <Login onLogin={(u) => { setUser(u); localStorage.setItem('sb_current_user', JSON.stringify(u)); navigate('/dashboard'); }} />}
        {route === "/dashboard" && user && <Dashboard user={user} setUser={setUser} />}
        {!user && (route === "/dashboard") && (
          <div className="p-6 bg-yellow-50 rounded shadow">Você precisa entrar para acessar o painel.</div>
        )}
      </main>

      <footer className="text-center text-sm text-slate-500 py-8">SiteBuilder Helper — Exemplo pronto para desenvolvimento</footer>
    </div>
  );
}

function Home({ onNavigate }) {
  return (
    <section className="space-y-6">
      <h2 className="text-xl font-semibold">Crie qualquer tipo de site — rápido</h2>
      <p>Escolha um template, registre-se, salve preferências e receba por email links e atividades relacionadas ao que você procura.</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card title="Templates Prontos" body={<p>Landing pages, blogs, lojas, portfólios e muito mais.</p>} footer={<button className="btn" onClick={() => onNavigate('/templates')}>Ver templates</button>} />
        <Card title="Registro & Login" body={<p>Conta simples para salvar suas preferências e receber atualizações.</p>} footer={<button className="btn" onClick={() => onNavigate('/register')}>Criar conta</button>} />
        <Card title="Emails & Atividades" body={<p>Assine categorias e receba links úteis relacionados.</p>} footer={<button className="btn" onClick={() => onNavigate('/templates')}>Começar</button>} />
      </div>
    </section>
  );
}

function Card({ title, body, footer }) {
  return (
    <div className="p-4 bg-white rounded shadow-sm">
      <h3 className="font-medium mb-2">{title}</h3>
      <div className="mb-4 text-sm">{body}</div>
      <div>{footer}</div>
    </div>
  );
}

function Templates() {
  const templates = [
    { id: 'landing', name: 'Landing Page', desc: 'Conversões rápidas — CTA forte.' },
    { id: 'blog', name: 'Blog', desc: 'Conteúdo e SEO.' },
    { id: 'ecom', name: 'E-commerce', desc: 'Loja com carrinho e pagamentos.' },
    { id: 'portfolio', name: 'Portfólio', desc: 'Mostrar trabalhos e contato.' },
    { id: 'saas', name: 'SaaS', desc: 'Páginas de produto e planos.' },
  ];

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold">Templates</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map(t => (
          <div key={t.id} className="p-4 bg-white rounded shadow-sm">
            <h4 className="font-medium">{t.name}</h4>
            <p className="text-sm mb-3">{t.desc}</p>
            <div className="flex gap-2">
              <button className="px-3 py-1 rounded border">Preview</button>
              <button className="px-3 py-1 rounded bg-indigo-600 text-white">Use template</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Register({ onRegister }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  function submit(e) {
    e.preventDefault();
    setError(null);
    if (!name || !email || !password) return setError('Preencha todos os campos');

    const users = JSON.parse(localStorage.getItem('sb_users') || '[]');
    if (users.find(u => u.email === email)) return setError('Email já cadastrado');

    const newUser = { id: Date.now().toString(), name, email, password, prefs: [] };
    users.push(newUser);
    localStorage.setItem('sb_users', JSON.stringify(users));
    onRegister(newUser);
  }

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h3 className="text-lg font-semibold mb-4">Criar Conta</h3>
      {error && <div className="mb-3 text-red-600">{error}</div>}
      <form onSubmit={submit} className="space-y-3">
        <input className="w-full p-2 border rounded" placeholder="Nome" value={name} onChange={e => setName(e.target.value)} />
        <input className="w-full p-2 border rounded" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input className="w-full p-2 border rounded" placeholder="Senha" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        <button className="w-full py-2 bg-indigo-600 text-white rounded">Registrar</button>
      </form>
    </div>
  );
}

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  function submit(e) {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem('sb_users') || '[]');
    const found = users.find(u => u.email === email && u.password === password);
    if (!found) return setError('Credenciais inválidas');
    onLogin(found);
  }

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h3 className="text-lg font-semibold mb-4">Entrar</h3>
      {error && <div className="mb-3 text-red-600">{error}</div>}
      <form onSubmit={submit} className="space-y-3">
        <input className="w-full p-2 border rounded" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input className="w-full p-2 border rounded" placeholder="Senha" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        <button className="w-full py-2 bg-indigo-600 text-white rounded">Entrar</button>
      </form>
    </div>
  );
}

function Dashboard({ user, setUser }) {
  const [prefs, setPrefs] = useState(user.prefs || []);
  const [available, setAvailable] = useState(['Landing', 'Blog', 'E-commerce', 'Portfolio', 'SaaS']);
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Keep local user in sync with localStorage
    const users = JSON.parse(localStorage.getItem('sb_users') || '[]');
    const idx = users.findIndex(u => u.id === user.id);
    if (idx >= 0) {
      users[idx].prefs = prefs;
      localStorage.setItem('sb_users', JSON.stringify(users));
      localStorage.setItem('sb_current_user', JSON.stringify(users[idx]));
      setUser(users[idx]);
    }
  }, [prefs]);

  function togglePref(p) {
    setPrefs(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);
  }

  function sendEmailSubscription() {
    // Demo fallback: open mail client with prefilled body. Replace with API call in production.
    const subject = encodeURIComponent('Assinatura de atualizações - SiteBuilder Helper');
    const body = encodeURIComponent(`Olá! Gostaria de receber atualizações sobre: ${prefs.join(', ')}\n\nEmail: ${user.email}`);
    window.location.href = `mailto:${user.email}?subject=${subject}&body=${body}`;
    setMessage('Abrindo cliente de email (fallback). Em produção, conecte-se a um provedor de e-mail transacional.');
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded shadow">
        <h3 className="font-semibold">Bem-vindo, {user.name}</h3>
        <p className="text-sm text-slate-600">Email: {user.email}</p>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <h4 className="font-medium mb-2">Preferências (assine tópicos para receber links)</h4>
        <div className="flex flex-wrap gap-2">
          {available.map(a => (
            <button key={a} onClick={() => togglePref(a)} className={`px-3 py-1 rounded border ${prefs.includes(a) ? 'bg-indigo-600 text-white' : ''}`}>{a}</button>
          ))}
        </div>
        <div className="mt-4">
          <button className="px-4 py-2 bg-green-600 text-white rounded" onClick={sendEmailSubscription}>Assinar por Email</button>
          {message && <div className="mt-2 text-sm text-slate-600">{message}</div>}
        </div>
      </div>

      <Suggestions prefs={prefs} />
    </div>
  );
}

function Suggestions({ prefs }) {
  // Simple curated suggestions per topic. In production, use a backend + crawler or API.
  const suggestionsDB = {
    'Landing': [
      { title: 'Como criar uma landing que converte', url: 'https://example.com/landing-conversoes' },
    ],
    'Blog': [
      { title: 'Guia de SEO para blogs', url: 'https://example.com/seo-blog' },
    ],
    'E-commerce': [
      { title: 'Configurar pagamentos e carrinho', url: 'https://example.com/ecom-pagamentos' },
    ],
    'Portfolio': [
      { title: 'Melhores práticas de portfólio', url: 'https://example.com/portfolio-dicas' },
    ],
    'SaaS': [
      { title: 'Página de pricing que vende', url: 'https://example.com/pricing' },
    ],
  };

  const merged = prefs.flatMap(p => suggestionsDB[p] || []);
  if (merged.length === 0) return (
    <div className="bg-white p-4 rounded shadow">
      <h4 className="font-medium">Sugestões</h4>
      <p className="text-sm text-slate-600">Escolha preferências para ver links e recursos.</p>
    </div>
  );

  return (
    <div className="bg-white p-4 rounded shadow">
      <h4 className="font-medium">Links e recursos relevantes</h4>
      <ul className="mt-3 space-y-2">
        {merged.map((s, i) => (
          <li key={i} className="flex items-center justify-between">
            <a href={s.url} target="_blank" rel="noreferrer" className="underline">{s.title}</a>
            <a href={`mailto:?subject=${encodeURIComponent(s.title)}&body=${encodeURIComponent(s.url)}`} className="text-sm">Enviar por email</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/*
  -------------------------
  Backend example (Node/Express + SendGrid) - put in server.js (production environment)

  const express = require('express');
  const bodyParser = require('body-parser');
  const sgMail = require('@sendgrid/mail');
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);

  const app = express();
  app.use(bodyParser.json());

  app.post('/api/subscribe', async (req, res) => {
    const { email, prefs } = req.body;
    // save to DB then send confirmation
    const msg = {
      to: email,
      from: 'no-reply@yoursite.com',
      subject: 'Confirmação de assinatura',
      text: `Você se inscreveu para: ${prefs.join(', ')}`,
    };
    try {
      await sgMail.send(msg);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.listen(4000);

  -------------------------
  Notes:
  - Replace localStorage auth with server-side hashed passwords (bcrypt) and JWT.
  - Use an actual database (Postgres, MongoDB) to store users/prefs.
  - For sending emails: SendGrid/Mailgun/Amazon SES in production. Use webhooks to track opens/clicks.
*/
