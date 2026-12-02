// =============================================================================
// ACCESO AL ASISTENTE (SOLO EN INICIO)
// -----------------------------------------------------------------------------
// Una fila en Inicio que abre el chat del asistente. Es el único sitio desde el
// que se abre (no está en Ajustes).
// =============================================================================

// Navegación.
import { router } from 'expo-router';

// Componentes compartidos.
import { FilaLista } from '@/compartido/componentes/Listas';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Tema visual.
import { useTema } from '@/compartido/tema';
// Traducción de los textos al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Componente TarjetaAccesoAsistente.
export function TarjetaAccesoAsistente() {
  // Colores del modo actual.
  const { colores } = useTema();
  // Tarjeta con una fila pulsable.
  return (
    <Tarjeta>
      <FilaLista
        icono="chatbubbles" // Icono de chat.
        colorIcono={colores.primario} // Color de la app.
        titulo={t('Asistente')} // Título.
        subtitulo={t('Pregúntale tus dudas, sin internet')} // Qué hace.
        onPress={() => router.push('/asistente')} // Abrir el chat.
      />
    </Tarjeta>
  );
}
