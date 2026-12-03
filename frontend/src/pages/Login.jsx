
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';

const estilosLogin = {
  wrapper: {
    minHeight: 'calc(100vh - 64px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
  },
  card: {
    width: '100%',
    maxWidth: '400px',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '28px',
    boxShadow: '0 4px 16px rgba(15, 23, 42, 0.08)',
    border: '1px solid #e2e8f0',
    textAlign: 'left',
  },
  title: {
    margin: '0 0 6px 0',
    fontSize: '1.45rem',
    fontWeight: 700,
    color: '#0f172a',
  },
  subtitle: {
    margin: '0 0 20px 0',
    fontSize: '0.9rem',
    color: '#64748b',
  },
  field: {
    marginBottom: '14px',
  },
  label: {
    display: 'block',
    fontSize: '0.88rem',
    fontWeight: 500,
    color: '#334155',
    marginBottom: '6px',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '0.92rem',
    boxSizing: 'border-box',
    outline: 'none',
  },
  error: {
    backgroundColor: '#fef2f2',
    color: '#dc2626',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    padding: '8px 12px',
    fontSize: '0.85rem',
    marginBottom: '14px',
  },
  button: {
    width: '100%',
    padding: '11px',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
};

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rolDemo, setRolDemo] = useState('estudiante');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Completa el correo universitario y la contraseña.');
      return;
    }

    setCargando(true);
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      const tokenRecibido = data.token;
      const rolRecibido = data.rol || data.user?.rol || 'estudiante';

      login(tokenRecibido, rolRecibido);
      navigate(rolRecibido === 'organizador' ? '/admin' : '/eventos');
    } catch (err) {
      if (err.message.includes('Failed to fetch')) {
        login('token-ejemplo-123', rolDemo);
        navigate(rolDemo === 'organizador' ? '/admin' : '/eventos');
      } else {
        setError(err.message);
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <div style={estilosLogin.wrapper}>
      <div style={estilosLogin.card}>
        <h2 style={estilosLogin.title}>Iniciar sesión</h2>
        <p style={estilosLogin.subtitle}>Plataforma de eventos universitarios</p>

        <form onSubmit={handleSubmit}>
          <div style={estilosLogin.field}>
            <label style={estilosLogin.label}>Correo universitario</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nombre@universidad.edu"
              style={estilosLogin.input}
            />
          </div>

          <div style={estilosLogin.field}>
            <label style={estilosLogin.label}>Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={estilosLogin.input}
            />
          </div>

          <div style={estilosLogin.field}>
            <label style={estilosLogin.label}>Rol (prueba local sin backend)</label>
            <select
              value={rolDemo}
              onChange={(e) => setRolDemo(e.target.value)}
              style={estilosLogin.input}
            >
              <option value="estudiante">Estudiante</option>
              <option value="organizador">Organizador</option>
            </select>
          </div>

          {error && <div style={estilosLogin.error}>{error}</div>}

          <button type="submit" disabled={cargando} style={estilosLogin.button}>
            {cargando ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>
      </div>
    </div>
  );
}