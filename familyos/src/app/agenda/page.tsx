
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ActivarNotificaciones from "@/components/ActivarNotificaciones";
import {
  programarRecordatorio,
  cancelarRecordatorio,
} from "@/lib/pushNotifications";

interface Evento {
  id: number;
  titulo: string;
  fecha: string;
  hora: string;
  descripcion: string;
}

const STORAGE_KEY = "familyos-eventos";

export default function AgendaPage() {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [titulo, setTitulo] = useState("");
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [cargando, setCargando] = useState(true);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);

  useEffect(() => {
    try {
      const guardados = localStorage.getItem(STORAGE_KEY);
      if (guardados) {
        const datos: unknown = JSON.parse(guardados);
        if (Array.isArray(datos)) setEventos(datos);
      }
    } catch (error) {
      console.error("Error al cargar eventos:", error);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (!cargando) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(eventos));
    }
  }, [eventos, cargando]);

  function limpiarFormulario() {
    setTitulo("");
    setFecha("");
    setHora("");
    setDescripcion("");
    setEditandoId(null);
  }

  async function guardarEvento() {
    if (!titulo.trim() || !fecha || !hora) {
      alert("Completa el título, la fecha y la hora.");
      return;
    }

    const fechaEvento = new Date(`${fecha}T${hora}:00`);

    if (Number.isNaN(fechaEvento.getTime()) || fechaEvento <= new Date()) {
      alert("Selecciona una fecha y hora futuras.");
      return;
    }

    const evento: Evento = {
      id: editandoId ?? Date.now(),
      titulo: titulo.trim(),
      fecha,
      hora,
      descripcion: descripcion.trim(),
    };

    setGuardando(true);

    try {
      const resultado = await programarRecordatorio(evento);

      setEventos((anteriores) =>
        editandoId !== null
          ? anteriores.map((actual) =>
              actual.id === editandoId ? evento : actual
            )
          : [...anteriores, evento]
      );

      limpiarFormulario();

      alert(
        resultado.scheduled === false
          ? "Evento guardado. Como faltan menos de 24 horas, no se programó una notificación."
          : "¡Evento guardado! Tu recordatorio quedó programado para 24 horas antes."
      );
    } catch (error) {
      console.error("Error guardando evento:", error);
      alert(
        error instanceof Error
          ? error.message
          : "No se pudo guardar el evento y programar su recordatorio."
      );
    } finally {
      setGuardando(false);
    }
  }

  function editarEvento(evento: Evento) {
    setEditandoId(evento.id);
    setTitulo(evento.titulo);
    setFecha(evento.fecha);
    setHora(evento.hora);
    setDescripcion(evento.descripcion);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function eliminarEvento(id: number) {
    if (!window.confirm("¿Seguro que deseas eliminar este evento?")) return;

    try {
      await cancelarRecordatorio(id);
      setEventos((anteriores) =>
        anteriores.filter((evento) => evento.id !== id)
      );

      if (editandoId === id) limpiarFormulario();
      alert("Evento eliminado y recordatorio cancelado.");
    } catch (error) {
      console.error("Error cancelando recordatorio:", error);
      alert(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el evento."
      );
    }
  }

  const eventosOrdenados = [...eventos].sort((a, b) =>
    `${a.fecha}T${a.hora}`.localeCompare(`${b.fecha}T${b.hora}`)
  );

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {menuAbierto && (
        <button
          aria-label="Cerrar menú"
          onClick={() => setMenuAbierto(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-800 bg-slate-900 p-6 transition-transform duration-300 lg:hidden ${
          menuAbierto ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-10 flex items-center justify-between">
          <h2 className="text-xl font-bold">FamilyOS</h2>
          <button
            onClick={() => setMenuAbierto(false)}
            className="rounded-lg p-2 text-xl hover:bg-slate-800"
            aria-label="Cerrar menú"
          >
            ✕
          </button>
        </div>

        <nav className="space-y-3">
          <Link
            href="/"
            onClick={() => setMenuAbierto(false)}
            className="block rounded-xl px-4 py-3 text-slate-300 hover:bg-slate-800"
          >
            ▦ Página principal
          </Link>

          <Link
            href="/agenda"
            onClick={() => setMenuAbierto(false)}
            className="block rounded-xl bg-violet-600 px-4 py-3 font-semibold"
          >
            ◷ Agenda
          </Link>
        </nav>

        <p className="mt-auto text-xs text-slate-500">
          Tu espacio personal y familiar.
        </p>
      </aside>

      <div className="mx-auto w-full max-w-5xl px-4 py-5 sm:px-6 sm:py-8">
        <header className="mb-8">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMenuAbierto(true)}
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xl hover:bg-slate-800 lg:hidden"
                aria-label="Abrir menú"
                aria-expanded={menuAbierto}
              >
                ☰
              </button>

              <div>
                <p className="text-xs text-slate-500">FAMILYOS / AGENDA</p>
                <h1 className="text-2xl font-bold sm:text-3xl">
                  Mi Agenda
                </h1>
              </div>
            </div>

            <Link
              href="/"
              className="hidden rounded-lg bg-violet-600 px-4 py-2 font-semibold hover:bg-violet-500 sm:inline-block"
            >
              Dashboard
            </Link>
          </div>

          <p className="text-sm text-slate-400">
            Organiza tus citas y actividades.
          </p>

          <div className="mt-5">
            <ActivarNotificaciones />
          </div>
        </header>

        <section className="mb-8 w-full max-w-xl space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-6">
          <h2 className="text-xl font-semibold">
            {editandoId !== null ? "Editar evento" : "Nuevo evento"}
          </h2>

          <input
            className="w-full min-w-0 rounded-lg bg-slate-800 p-3 text-base outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Título del evento"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="min-w-0 text-sm text-slate-400">
              Fecha
              <input
                className="mt-2 w-full min-w-0 rounded-lg bg-slate-800 p-3 text-base text-white"
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
              />
            </label>

            <label className="min-w-0 text-sm text-slate-400">
              Hora
              <input
                className="mt-2 w-full min-w-0 rounded-lg bg-slate-800 p-3 text-base text-white"
                type="time"
                value={hora}
                onChange={(e) => setHora(e.target.value)}
              />
            </label>
          </div>

          <textarea
            className="min-h-24 w-full rounded-lg bg-slate-800 p-3 text-base outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Descripción (opcional)"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
          />

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={guardarEvento}
              disabled={guardando}
              className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500 disabled:opacity-50 sm:w-auto"
            >
              {guardando
                ? "Guardando..."
                : editandoId !== null
                  ? "Guardar cambios"
                  : "Agregar evento"}
            </button>

            {editandoId !== null && (
              <button
                onClick={limpiarFormulario}
                disabled={guardando}
                className="w-full rounded-lg bg-slate-700 px-5 py-3 hover:bg-slate-600 disabled:opacity-50 sm:w-auto"
              >
                Cancelar
              </button>
            )}
          </div>
        </section>

        <section className="w-full max-w-xl space-y-4">
          <h2 className="text-xl font-semibold">
            Mis eventos ({eventos.length})
          </h2>

          {cargando ? (
            <p className="text-slate-400">Cargando eventos...</p>
          ) : eventosOrdenados.length === 0 ? (
            <p className="text-slate-400">Todavía no tienes eventos.</p>
          ) : (
            eventosOrdenados.map((evento) => (
              <article
                key={evento.id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-5"
              >
                <h3 className="break-words text-lg font-bold">
                  {evento.titulo}
                </h3>

                <p className="mt-1 text-sm text-slate-300">
                  {evento.fecha} · {evento.hora}
                </p>

                {evento.descripcion && (
                  <p className="my-2 break-words text-sm text-slate-400">
                    {evento.descripcion}
                  </p>
                )}

                <div className="mt-4 flex gap-5">
                  <button
                    onClick={() => editarEvento(evento)}
                    className="text-sm font-medium text-blue-400 hover:text-blue-300"
                  >
                    Editar
                  </button>

                  <button
                    onClick={() => eliminarEvento(evento.id)}
                    className="text-sm font-medium text-red-400 hover:text-red-300"
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}

