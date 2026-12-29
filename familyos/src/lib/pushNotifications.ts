
export async function activarNotificaciones() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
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

  function convertirClave(clave: string) {
    const padding = "=".repeat((4 - (clave.length % 4)) % 4);
    const base64 = (clave + padding).replace(/-/g, "+").replace(/_/g, "/");
    const raw = window.atob(base64);

    return Uint8Array.from(raw, (char) => char.charCodeAt(0));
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

  return "¡Notificaciones activadas y prueba enviada correctamente!";
}
