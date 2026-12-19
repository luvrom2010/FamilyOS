
"use client";

import { useState } from "react";

interface Evento {
  id: number;
  titulo: string;
  fecha: string;
  hora: string;
  descripcion: string;
}

export default function AgendaPage() {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [titulo, setTitulo] = useState("");
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [descripcion, setDescripcion] = useState("");

  function agregarEvento() {
    if (!titulo || !fecha || !hora) {
      alert("Completa el título, la fecha y la hora.");
      return;
    }

    const nuevoEvento: Evento = {
      id: Date.now(),
      titulo,
      fecha,
      hora,
      descripcion,
    };

    setEventos([...eventos, nuevoEvento]);

    setTitulo("");
    setFecha("");
    setHora("");
    setDescripcion("");
  }

  function eliminarEvento(id: number) {
    setEventos(eventos.filter((evento) => evento.id !== id));
  }

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <h1 className="mb-2 text-3xl font-bold">Mi Agenda</h1>

      <p className="mb-8 text-slate-400">
        Organiza tus citas y actividades.
      </p>

      <section className="mb-8 max-w-xl space-y-4 rounded-xl bg-slate-900 p-6">
        <h2 className="text-xl font-semibold">Nuevo evento</h2>

        <input
          className="w-full rounded-lg bg-slate-800 p-3"
          placeholder="Título del evento"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
        />

        <input
          className="w-full rounded-lg bg-slate-800 p-3"
          type="date"
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
        />

        <input
          className="w-full rounded-lg bg-slate-800 p-3"
          type="time"
          value={hora}
          onChange={(e) => setHora(e.target.value)}
        />

        <textarea
          className="w-full rounded-lg bg-slate-800 p-3"
          placeholder="Descripción (opcional)"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
        />

        <button
          onClick={agregarEvento}
          className="rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500"
        >
          Agregar evento
        </button>
      </section>

      <section className="max-w-xl space-y-4">
        <h2 className="text-xl font-semibold">Mis eventos</h2>

        {eventos.length === 0 && (
          <p className="text-slate-400">
            Todavía no tienes eventos.
          </p>
        )}

        {eventos.map((evento) => (
          <article
            key={evento.id}
            className="rounded-xl bg-slate-900 p-5"
          >
            <h3 className="text-lg font-bold">{evento.titulo}</h3>

            <p className="text-slate-300">
              {evento.fecha} · {evento.hora}
            </p>

            <p className="my-2 text-slate-400">
              {evento.descripcion}
            </p>

            <button
              onClick={() => eliminarEvento(evento.id)}
              className="text-sm text-red-400 hover:text-red-300"
            >
              Eliminar
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}
