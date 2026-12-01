// =============================================================================
// TARJETA "COPIA DE SEGURIDAD" (EN CONFIGURACIÓN)
// -----------------------------------------------------------------------------
// Tus datos solo viven en este dispositivo. Esta tarjeta permite:
//   - Guardar una copia: crea un archivo con todos tus datos y abre el menú
//     "Compartir" para guardarlo en Archivos, iCloud Drive, enviarlo por correo...
//   - Recuperar una copia: elige un archivo de copia y sustituye los datos
//     actuales por los de la copia (pidiendo confirmación antes).
// =============================================================================

// useState guarda el mensaje que se muestra tras guardar o recuperar.
import { useState } from 'react';
// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { Icono } from '@/compartido/componentes/Icono';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Fecha corta para mostrar la fecha de la copia.
import { fechaCorta } from '@/compartido/fechas';
// Tema visual.
import { crearEstilos, espacio, useTema } from '@/compartido/tema';
// Pedir confirmación.
import { confirmar } from '@/compartido/utilidades';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Guardar y abrir archivos (Expo elige la versión web o la nativa automáticamente).
import { elegirArchivo, guardarArchivo, PUEDE_RECUPERAR } from './archivos';
// Crear y leer el contenido de las copias.
import { crearTextoCopia, leerCopia, nombreArchivoCopia } from './copia';

// Mensaje que se muestra bajo los botones: texto y si es un error o un éxito.
interface Mensaje {
  texto: string; // Texto del mensaje.
  error: boolean; // true = error (rojo); false = todo bien (verde).
}

// Componente de la tarjeta.
export function TarjetaCopiaSeguridad() {
  // Colores y textos del modo actual (claro u oscuro).
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Acción para sustituir los datos por los de una copia.
  const restaurarDatos = useAlmacen((estado) => estado.restaurarDatos);
  // Mensaje actual (null = ninguno).
  const [mensaje, setMensaje] = useState<Mensaje | null>(null);

  // Guarda la copia. No esperamos a nada antes de llamar a guardarArchivo, porque el
  // navegador solo deja abrir el menú "Compartir" justo después de tocar el botón.
  function guardar() {
    // Fecha y hora actuales.
    const ahora = new Date();
    // Texto de la copia con los datos actuales del almacén.
    const contenido = crearTextoCopia(useAlmacen.getState(), ahora);
    // Guardamos el archivo y, al terminar, mostramos un mensaje según el resultado.
    guardarArchivo(nombreArchivoCopia(ahora), contenido)
      .then((resultado) => {
        // Si el usuario canceló, quitamos cualquier mensaje anterior.
        if (resultado === 'cancelado') return setMensaje(null);
        // Si no, confirmamos que la copia está hecha.
        setMensaje({
          texto:
            resultado === 'descargado'
              ? 'Copia descargada. Guárdala en un lugar seguro.' // Se descargó.
              : 'Copia creada. Guárdala en un lugar seguro, por ejemplo en Archivos o iCloud Drive.', // Se compartió.
          error: false, // Es un éxito.
        });
      })
      // Si algo falla, mostramos un error.
      .catch(() => setMensaje({ texto: 'No se ha podido crear la copia. Inténtalo de nuevo.', error: true }));
  }

  // Recupera una copia elegida por el usuario.
  async function recuperar() {
    // Quitamos el mensaje anterior.
    setMensaje(null);
    // Intentamos todo el proceso; cualquier error se muestra en la tarjeta.
    try {
      // Mostramos el selector de archivos y leemos el texto del archivo elegido.
      const contenido = await elegirArchivo();
      // Si no eligió nada, terminamos.
      if (contenido === null) return;
      // Comprobamos el archivo y obtenemos sus datos (lanza un error si no es válido).
      const copia = leerCopia(contenido);
      // Fecha de la copia para mostrarla (solo el día).
      const fecha = copia.fecha ? fechaCorta(copia.fecha.slice(0, 10)) : 'fecha desconocida';
      // Pedimos confirmación, porque se sustituyen los datos actuales.
      const aceptado = await confirmar(
        'Recuperar copia', // Título.
        `Se sustituirán tus datos actuales por los de la copia del ${fecha} (${copia.datos.cuentas.length} cuentas y ${copia.datos.movimientos.length} movimientos).`, // Mensaje.
        'Recuperar', // Texto del botón.
      );
      // Si no acepta, terminamos.
      if (!aceptado) return;
      // Sustituimos los datos.
      restaurarDatos(copia.datos);
      // Mensaje de éxito.
      setMensaje({ texto: `Copia del ${fecha} recuperada.`, error: false });
    } catch (error) {
      // Mostramos el mensaje del error (o uno genérico).
      setMensaje({ texto: error instanceof Error ? error.message : 'No se ha podido leer el archivo.', error: true });
    }
  }

  // Dibujamos la tarjeta.
  return (
    <Tarjeta titulo="Copia de seguridad" icono="cloud-upload-outline">
      {/* Explicación. */}
      <Text style={texto.secundario}>
        Tus datos solo están en este dispositivo. Guarda una copia de vez en cuando para no perderlos si cambias de móvil
        o se borran los datos del navegador.
      </Text>
      {/* Botón para guardar la copia. */}
      <Boton titulo="Guardar copia de seguridad" icono="download-outline" onPress={guardar} />
      {/* Botón para recuperar una copia (solo donde se puede elegir un archivo). */}
      {PUEDE_RECUPERAR ? (
        <Boton titulo="Recuperar una copia" icono="refresh-outline" variante="secundario" onPress={recuperar} />
      ) : null}
      {/* Mensaje tras guardar o recuperar. */}
      {mensaje ? (
        // Fila con icono y texto.
        <View style={estilos.mensaje}>
          {/* Icono: aviso en rojo o marca en verde. */}
          <Icono
            nombre={mensaje.error ? 'alert-circle-outline' : 'checkmark-circle-outline'}
            color={mensaje.error ? colores.gasto : colores.ingreso}
            tamano={18}
          />
          {/* Texto del mensaje con el mismo color. */}
          <Text style={[texto.normal, estilos.flexible, { color: mensaje.error ? colores.gasto : colores.ingreso }]}>
            {mensaje.texto}
          </Text>
        </View>
      ) : null}
    </Tarjeta>
  );
}

// Estilos de la tarjeta (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Fila del mensaje.
  mensaje: { flexDirection: 'row', gap: espacio.s, alignItems: 'flex-start' },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1 },
}));
