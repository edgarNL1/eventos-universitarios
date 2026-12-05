// Barra de progreso de cupos: muestra qué porcentaje del cupo ya está ocupado.
export default function CupoBar({ cupoMaximo, cuposDisponibles }) {
  const ocupados = cupoMaximo - cuposDisponibles;
  const pct = cupoMaximo > 0 ? Math.round((ocupados / cupoMaximo) * 100) : 0;
  const nivel = pct >= 100 ? 'full' : pct >= 80 ? 'warn' : 'ok';

  return (
    <div className="cupo">
      <div
        className="cupo-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={cupoMaximo}
        aria-valuenow={ocupados}
        aria-label="Cupos ocupados"
      >
        <div className={`cupo-fill cupo-${nivel}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="cupo-text">
        <span>{ocupados} de {cupoMaximo} ocupados</span>
        <strong className={`cupo-${nivel}-text`}>
          {cuposDisponibles === 0 ? 'Cupo lleno' : `${cuposDisponibles} disponibles`}
        </strong>
      </div>
    </div>
  );
}
