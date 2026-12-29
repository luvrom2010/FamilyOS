
export async function activarNotificaciones(): Promise<string> {
  if (
    !("serviceWorker" in navigator) ||
    !("PushManager" in window)
  ) {
    throw new Error("Tu navegador no admite notificaciones push.");
  }

  if (!("Notification" in window)) {
    throw new Error("Las notificaciones no están disponibles.");
  }

  const permiso = await Notification.requestPermission();

  if (permiso !== "granted") {
    throw new Error("No autorizaste las notificaciones.");
  }

  const registro = await navigator.serviceWorker.ready;
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

  if (!publicKey) {
    throw new Error("No se encontró la clave pública VAPID.");
  }

  function convertirClave(clave: string): ArrayBuffer {
    const padding = "=".repeat((4 - (clave.length % 4)) % 4);
    const base64 = (clave + padding)
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const raw = window.atob(base64);
    const buffer = new ArrayBuffer(raw.length);
    const bytes = new Uint8Array(buffer);

    for (let i = 0; i < raw.length; i++) {
      bytes[i] = raw.charCodeAt(i);
    }

    return buffer;
  }

  let suscripcion = await registro.pushManager.getSubscription();

  if (!suscripcion) {
    suscripcion = await registro.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: convertirClave(publicKey),
    });
  }

  const datosSuscripcion = suscripcion.toJSON();

  const respuesta = await fetch("/api/push/subscribe", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datosSuscripcion),
  });

  if (!respuesta.ok) {
    throw new Error("No se pudo registrar el dispositivo.");
  }

  const prueba = await fetch("/api/push/test", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datosSuscripcion),
  });

  if (!prueba.ok) {
    const error = await prueba.json().catch(() => null);

    throw new Error(
      error?.error || "No se pudo enviar la notificación de prueba."
    );
  }

  return "¡Notificaciones activadas y dispositivo registrado correctamente!";
}

export async function programarRecordatorio(
  evento: {
    id: number;
    titulo: string;
    fecha: string;
    hora: string;
  }
): Promise<{ success: boolean; scheduled?: boolean; message?: string }> {
  const fechaLocal = new Date(
    `${evento.fecha}T${evento.hora}:00`
  );

  if (Number.isNaN(fechaLocal.getTime())) {
    throw new Error("La fecha u hora del evento no es válida.");
  }

  const respuesta = await fetch("/api/reminders/schedule", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      eventId: String(evento.id),
      title: evento.titulo,
      eventDateTime: fechaLocal.toISOString(),
    }),
  });

  const resultado = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(
      resultado.error || "No se pudo programar el recordatorio."
    );
  }

  return resultado;
}

export async function cancelarRecordatorio(
  eventId: number
): Promise<void> {
  const respuesta = await fetch("/api/reminders/schedule", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      eventId: String(eventId),
      action: "cancel",
    }),
  });

  if (!respuesta.ok) {
    throw new Error("No se pudo cancelar el recordatorio.");
  }
}


