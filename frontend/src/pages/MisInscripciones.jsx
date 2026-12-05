import { useCallback, useEffect, useState } from 'react';
import CupoBar from '../components/CupoBar';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';
import { MOCK_EVENTOS } from '../data/mockEventos';

function formatFecha(fechaIso) {
  if (!fechaIso) return 'Fecha por confirmar';
  return new Date(fechaIso).toLocaleString('es-BO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function esPasado(fechaIso) {
  return new Date(fechaIso) < new Date();
}

export default function MisInscripciones() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [msg, setMsg] = useState({ type: 'error', text: '' });

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      // TODO: Reemplazar con llamada real a GET /api/inscripciones/mias
      await new Promise((res) => setTimeout(res, 300));
      setItems([
        {
          id: 101,
          eventoId: MOCK_EVENTOS[0].id,
          estado: 'INSCRITO',
          asistencia: false,
          evento: MOCK_EVENTOS[0],
        },
      ]);
    } catch (err) {
      setMsg({ type: 'error', text: 'No se pudieron cargar tus inscripciones. Intenta más tarde.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const cancelar = async (insc) => {
    if (!window.confirm(`¿Cancelar tu inscripción a "${insc.evento.titulo}"?`)) return;
    setBusyId(insc.id);
    setMsg({ type: 'error', text: '' });
    try {
      // TODO: Reemplazar con DELETE /api/eventos/:eventoId/inscribir
      await new Promise((res) => setTimeout(res, 300));

      setItems((prev) =>
        prev.map((item) =>
          item.id === insc.id
            ? {
              ...item,
              estado: 'CANCELADO',
              evento: {
                ...item.evento,
                cuposDisponibles: item.evento.cuposDisponibles + 1,
              },
            }
            : item
        )
      );
      setMsg({ type: 'success', text: 'Inscripción cancelada, el cupo fue liberado.' });
    } catch (err) {
      setMsg({ type: 'error', text: 'Error al cancelar la inscripción con el servidor.' });
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner />;

  return (
    <>
      <h1>Mis inscripciones</h1>
      <Alert type={msg.type} onClose={() => setMsg({ ...msg, text: '' })}>
        {msg.text}
      </Alert>

      {items.length === 0 ? (
        <p className="empty">Aún no te inscribiste en ningún evento.</p>
      ) : (
        <div className="list">
          {items.map((i) => {
            const activa = i.estado === 'INSCRITO';
            return (
              <article key={i.id} className={`card row ${activa ? '' : 'dim'}`}>
                <div className="row-main">
                  <h3>{i.evento.titulo}</h3>
                  <ul className="meta">
                    <li>📅 {formatFecha(i.evento.fechaHora)}</li>
                    <li>📍 {i.evento.lugar}</li>
                  </ul>
                  <div className="badges">
                    <span className={`badge ${activa ? 'badge-ok' : 'badge-off'}`}>
                      {activa ? 'Inscrito' : 'Cancelado'}
                    </span>
                    {i.asistencia && <span className="badge badge-gold">Asistencia registrada</span>}
                  </div>
                  {activa && (
                    <CupoBar
                      cupoMaximo={i.evento.cupoMaximo}
                      cuposDisponibles={i.evento.cuposDisponibles}
                    />
                  )}
                </div>
                {activa && !esPasado(i.evento.fechaHora) && (
                  <button
                    className="btn btn-danger"
                    disabled={busyId === i.id}
                    onClick={() => cancelar(i)}
                  >
                    {busyId === i.id ? 'Cancelando...' : 'Cancelar'}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
