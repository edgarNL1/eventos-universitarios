import { BrowserRouter, Routes, Route, Navigate, NavLink, Link, useParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import RutaProtegida from './components/RutaProtegida';
import Login from './pages/Login';

const estilos = {
  app: {
    minHeight: '100vh',
    backgroundColor: '#f4f6f9',
    color: '#1e293b',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  navbar: {
    backgroundColor: '#0f172a',
    color: '#ffffff',
    padding: '0 28px',
    height: '62px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  },
  brand: {
    fontWeight: 700,
    fontSize: '1.05rem',
    color: '#ffffff',
    textDecoration: 'none',
    letterSpacing: '0.3px',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '18px',
  },
  link: ({ isActive }) => ({
    color: isActive ? '#38bdf8' : '#cbd5e1',
    textDecoration: 'none',
    fontSize: '0.92rem',
    fontWeight: isActive ? 600 : 400,
    padding: '6px 10px',
    borderRadius: '6px',
    backgroundColor: isActive ? 'rgba(56, 189, 248, 0.12)' : 'transparent',
  }),
  userBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  badge: {
    backgroundColor: '#1e293b',
    border: '1px solid #334155',
    color: '#e2e8f0',
    fontSize: '0.78rem',
    padding: '4px 10px',
    borderRadius: '999px',
    textTransform: 'capitalize',
  },
  logoutBtn: {
    backgroundColor: '#ef4444',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    padding: '7px 12px',
    fontSize: '0.85rem',
    fontWeight: 500,
    cursor: 'pointer',
  },
  container: {
    maxWidth: '960px',
    margin: '32px auto',
    padding: '0 20px',
  },
  card: {
  backgroundColor: '#ffffff',
  borderRadius: '12px',
  padding: '28px',
  boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)',
  border: '1px solid #e2e8f0',
  textAlign: 'left',
 },
  title: {
    margin: '0 0 8px 0',
    fontSize: '1.5rem',
    fontWeight: 700,
    color: '#0f172a',
  },
  subtitle: {
    margin: '0 0 20px 0',
    color: '#64748b',
    fontSize: '0.95rem',
  },
  primaryLink: {
    display: 'inline-block',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    textDecoration: 'none',
    padding: '9px 16px',
    borderRadius: '8px',
    fontSize: '0.9rem',
    fontWeight: 500,
  },
};

function Eventos() {
  return (
    <div style={estilos.card}>
      <h2 style={estilos.title}>Eventos Universitarios</h2>
      <p style={estilos.subtitle}>
        Explora las actividades académicas, charlas y talleres disponibles en el campus.
      </p>
      <Link to="/eventos/1" style={estilos.primaryLink}>
        Ver detalle del evento #1
      </Link>
    </div>
  );
}

function EventoDetalle() {
  const { id } = useParams();
  return (
    <div style={estilos.card}>
      <h2 style={estilos.title}>Detalle del Evento #{id}</h2>
      <p style={estilos.subtitle}>
        Información general, fecha, lugar y disponibilidad de cupos.
      </p>
      <Link to="/eventos" style={estilos.primaryLink}>
        Volver al listado
      </Link>
    </div>
  );
}

function MisInscripciones() {
  return (
    <div style={estilos.card}>
      <h2 style={estilos.title}>Mis Inscripciones</h2>
      <p style={estilos.subtitle}>
        Consulta aquí los eventos universitarios en los que confirmaste tu asistencia.
      </p>
    </div>
  );
}

function Admin() {
  return (
    <div style={estilos.card}>
      <h2 style={estilos.title}>Panel de Organizador</h2>
      <p style={estilos.subtitle}>
        Gestión de eventos: creación y edición (título, descripción, fecha, lugar y cupo).
      </p>
    </div>
  );
}

function Navbar() {
  const { isAuthenticated, rol, logout } = useAuth();
  if (!isAuthenticated) return null;

  return (
    <nav style={estilos.navbar}>
      <div style={estilos.navLinks}>
        <Link to="/eventos" style={estilos.brand}>
          Eventos UNI
        </Link>
        <NavLink to="/eventos" style={estilos.link}>
          Eventos
        </NavLink>
        <NavLink to="/mis-inscripciones" style={estilos.link}>
          Mis Inscripciones
        </NavLink>
        {rol === 'organizador' && (
          <NavLink to="/admin" style={estilos.link}>
            Administración
          </NavLink>
        )}
      </div>

      <div style={estilos.userBox}>
        <span style={estilos.badge}>{rol || 'usuario'}</span>
        <button type="button" onClick={logout} style={estilos.logoutBtn}>
          Cerrar sesión
        </button>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div style={estilos.app}>
          <Navbar />
          <main style={estilos.container}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                path="/eventos"
                element={
                  <RutaProtegida>
                    <Eventos />
                  </RutaProtegida>
                }
              />
              <Route
                path="/eventos/:id"
                element={
                  <RutaProtegida>
                    <EventoDetalle />
                  </RutaProtegida>
                }
              />
              <Route
                path="/mis-inscripciones"
                element={
                  <RutaProtegida>
                    <MisInscripciones />
                  </RutaProtegida>
                }
              />
              <Route
                path="/admin"
                element={
                  <RutaProtegida rolRequerido="organizador">
                    <Admin />
                  </RutaProtegida>
                }
              />
              <Route path="*" element={<Navigate to="/eventos" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}