import { useCallback, useEffect, useState } from 'react';
import CupoBar from '../components/CupoBar';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';
import { apiFetch } from '../services/api';

function formatFecha(fechaIso) {
  if (!fechaIso) return 'Fecha por confirmar';
  return new Date(fechaIso).toLocaleString('es-BO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function esPasado(fechaIso) {
  if (!fechaIso) return false;
  return new Date(fechaIso) < new Date();
}

export default function MisInscripciones() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [msg, setMsg] = useState({ type: 'error', text: '' });

  const cargar = useCallback(async () => {
    setLoading(true);
    setMsg({ type: 'error', text: '' });
    try {
      const [dataInsc, dataEventos, dataCupos] = await Promise.all([
        apiFetch('/eventos/mis-inscripciones'),
        apiFetch('/eventos').catch(() => []),
        apiFetch('/eventos/cupos').catch(() => ({})),
      ]);

      const rawLista = Array.isArray(dataInsc)
        ? dataInsc
        : dataInsc.inscripciones || dataInsc.data || [];
      const listaEventos = Array.isArray(dataEventos)
        ? dataEventos
        : dataEventos.eventos || dataEventos.data || [];
      const cuposMap = dataCupos.cupos || dataCupos || {};

      const eventosById = new Map(listaEventos.map((ev) => [String(ev.id), ev]));

      const normalizados = rawLista.map((item, idx) => {
        const eventoId = item.eventoId ?? item.evento?.id ?? item.id;
        const evBase = item.evento || eventosById.get(String(eventoId)) || {};
        const cupoMaximo = Number(evBase.cupoMaximo ?? evBase.cupo ?? 0);
        const cuposDisponibles = Number(
          cuposMap[eventoId] ?? cuposMap[String(eventoId)] ?? evBase.cuposDisponibles ?? cupoMaximo
        );

        return {
          id: item.id ?? `${eventoId}-${idx}`,
          eventoId,
          estado: String(item.estado || 'INSCRITO').toUpperCase(),
          asistencia: Boolean(item.asistencia),
          evento: {
            ...evBase,
            id: eventoId,
            titulo: evBase.titulo || `Evento #${eventoId}`,
            fechaHora: evBase.fechaHora || evBase.fecha || null,
            lugar: evBase.lugar || evBase.ubicacion || 'Por confirmar',
            cupoMaximo,
            cuposDisponibles,
          },
        };
      });

      setItems(normalizados);
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'No se pudieron cargar tus inscripciones.' });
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
      const res = await apiFetch(`/eventos/${insc.eventoId}/inscripcion`, {
        method: 'DELETE',
      });

      setItems((prev) =>
        prev.map((item) =>
          item.id === insc.id
            ? {
                ...item,
                estado: 'CANCELADO',
                evento: {
                  ...item.evento,
                  cuposDisponibles: Math.min(
                    Number(item.evento.cupoMaximo),
                    Number(item.evento.cuposDisponibles) + 1
                  ),
                },
              }
            : item
        )
      );
      setMsg({
        type: 'success',
        text: res.mensaje || 'Inscripción cancelada, el cupo fue liberado.',
      });
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Error al cancelar la inscripción con el servidor.' });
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