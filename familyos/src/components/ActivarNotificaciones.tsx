
"use client";

import { useState } from "react";
import { activarNotificaciones } from "@/lib/pushNotifications";

export default function ActivarNotificaciones() {
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);

  async function activar() {
    try {
      setCargando(true);
      setMensaje("");

      const resultado = await activarNotificaciones();
      setMensaje(resultado);
    } catch (error) {
      setMensaje(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al activar las notificaciones."
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={activar}
        disabled={cargando}
        className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {cargando ? "Activando..." : "🔔 Activar notificaciones"}
      </button>

      {mensaje && <p className="text-sm">{mensaje}</p>}
    </div>
  );
}
