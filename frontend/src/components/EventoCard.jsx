import CupoBar from './CupoBar';

function formatFecha(fechaIso) {
  if (!fechaIso) return 'Fecha por confirmar';
  return new Date(fechaIso).toLocaleString('es-BO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

// Tarjeta de evento. Las acciones (botones) las inyecta cada página vía `children`.
export default function EventoCard({ evento, children }) {
  return (
    <article className="card">
      {evento.carrera && <span className="tag">{evento.carrera}</span>}
      <h3>{evento.titulo}</h3>
      <p className="muted">{evento.descripcion}</p>
      <ul className="meta">
        <li>📅 {formatFecha(evento.fechaHora)}</li>
        <li>📍 {evento.lugar}</li>
        {evento.organizador && <li>🎓 {evento.organizador.nombre}</li>}
      </ul>
      <CupoBar cupoMaximo={evento.cupoMaximo} cuposDisponibles={evento.cuposDisponibles} />
      {children && <div className="card-actions">{children}</div>}
    </article>
  );
}
