import { createFileRoute } from "@tanstack/react-router";

const TITLE = "Política de Privacidad — Interclubs Manager 26";
const DESC = "Cómo Interclubs Manager 26 trata tus datos: todo se guarda en tu dispositivo, sin recopilar datos personales.";

export const Route = createFileRoute("/privacidad")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Privacidad,
});

function Privacidad() {
  const box = { backgroundColor: "#f6efe2", color: "#2a1d12" };
  return (
    <div className="min-h-screen px-4 py-8" style={{ backgroundColor: "#1a120c" }}>
      <article className="mx-auto max-w-3xl rounded-lg p-6 leading-relaxed space-y-4" style={box}>
        <h1 className="text-2xl font-bold">Política de Privacidad de Interclubs Manager 26</h1>
        <p className="text-sm">Última actualización: 5 de octubre de 2026</p>

        <h2 className="text-xl font-semibold">1. Responsable</h2>
        <p>Esta política se aplica a la aplicación Interclubs Manager 26 (web y Android). Contacto: <a className="underline" href="mailto:privacidad@interclubsmanager26.app">privacidad@interclubsmanager26.app</a>.</p>

        <h2 className="text-xl font-semibold">2. Datos que recogemos</h2>
        <p>No recogemos datos personales. No pedimos registro, nombre, correo, ubicación ni contactos. La partida (club, jugadores, ligas, compras y progreso) se guarda únicamente en el almacenamiento local de tu dispositivo y nunca se envía a nuestros servidores.</p>

        <h2 className="text-xl font-semibold">3. Uso de la cámara</h2>
        <p>La cámara solo se usa, si tú lo permites, para leer códigos QR de recompensas en la pantalla "Canjear QR". La lectura se hace en el propio dispositivo: no se graban, guardan ni envían imágenes ni vídeo. Puedes retirar el permiso cuando quieras en los ajustes de tu teléfono.</p>

        <h2 className="text-xl font-semibold">4. Compartición con terceros</h2>
        <p>No compartimos, vendemos ni cedemos datos a terceros. La app no incluye publicidad, analíticas de terceros ni herramientas de rastreo.</p>

        <h2 className="text-xl font-semibold">5. Almacenamiento y borrado</h2>
        <p>Los datos permanecen en tu dispositivo. Puedes borrarlos en cualquier momento eliminando los datos de la app o desinstalándola.</p>

        <h2 className="text-xl font-semibold">6. Menores</h2>
        <p>La app es apta para todos los públicos y no recoge conscientemente información de menores.</p>

        <h2 className="text-xl font-semibold">7. Cambios</h2>
        <p>Si esta política cambia, publicaremos la nueva versión en esta misma página con su fecha de actualización.</p>
      </article>
    </div>
  );
}
