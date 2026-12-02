// =============================================================================
// HOJA INFERIOR (VENTANA QUE SUBE DESDE ABAJO)
// -----------------------------------------------------------------------------
// Ventana al estilo del iPhone que aparece pegada al borde de abajo, con el
// resto de la pantalla oscurecido. Arriba tiene "Cancelar", un título y
// "Hecho". Se usa para las ruedas de fecha y de periodo. Deja libre la barra
// de inicio del iPhone (la rayita de abajo).
// =============================================================================

// ReactNode es el tipo de "cualquier cosa que se puede dibujar".
import type { ReactNode } from 'react';
// Componentes básicos de React Native.
import { Modal, Pressable, Text, View } from 'react-native';
// Márgenes que el móvil reserva abajo (la barra de inicio del iPhone).
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Tema visual.
import { anchoMaximo, crearEstilos, espacio, radio, tipografia } from '../tema';
// Botón reutilizable.
import { Boton } from './Boton';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Propiedades de la hoja.
interface Props {
  visible: boolean; // ¿Se ve la hoja?
  titulo: string; // Título del centro.
  onCerrar: () => void; // Al pulsar "Cancelar" o tocar fuera.
  onAceptar: () => void; // Al pulsar "Hecho".
  children: ReactNode; // Contenido de la hoja.
}

// Componente HojaInferior.
export function HojaInferior({ visible, titulo, onCerrar, onAceptar, children }: Props) {
  // Ventana transparente que aparece suavemente; el botón "atrás" de Android la cierra.
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCerrar}>
      {/* El contenido solo existe mientras se ve (así empieza siempre de nuevo). */}
      {visible ? (
        <ContenidoHoja titulo={titulo} onCerrar={onCerrar} onAceptar={onAceptar}>
          {children}
        </ContenidoHoja>
      ) : null}
    </Modal>
  );
}

// Contenido de la hoja: fondo oscuro y la hoja con su cabecera.
function ContenidoHoja({ titulo, onCerrar, onAceptar, children }: Omit<Props, 'visible'>) {
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Margen de abajo del móvil (barra de inicio).
  const margenes = useSafeAreaInsets();
  // Dibujamos la hoja.
  return (
    <View style={estilos.pantalla}>
      {/* Fondo oscuro: al tocarlo se cierra sin cambiar nada. */}
      <Pressable style={estilos.fondo} onPress={onCerrar} accessibilityLabel={t('Cerrar sin cambiar')} />
      {/* Hoja de abajo (deja libre la barra de inicio del iPhone). */}
      <View style={[estilos.hoja, { paddingBottom: espacio.l + margenes.bottom }]}>
        {/* Cabecera: Cancelar · título · Hecho. */}
        <View style={estilos.cabecera}>
          <Boton titulo={t('Cancelar')} variante="texto" compacto onPress={onCerrar} />
          <Text style={estilos.titulo} numberOfLines={1}>
            {titulo}
          </Text>
          <Boton titulo={t('Hecho')} variante="texto" compacto onPress={onAceptar} />
        </View>
        {/* Contenido. */}
        {children}
      </View>
    </View>
  );
}

// Estilos de la hoja (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Ocupa toda la pantalla y coloca la hoja abajo.
  pantalla: { flex: 1, justifyContent: 'flex-end' },
  // Fondo oscuro semitransparente detrás de la hoja.
  fondo: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: c.sombra, opacity: 0.45 },
  // Hoja con esquinas de arriba redondeadas.
  hoja: {
    backgroundColor: c.tarjeta, // Fondo de tarjeta.
    borderTopLeftRadius: radio.l, // Esquina de arriba a la izquierda.
    borderTopRightRadius: radio.l, // Esquina de arriba a la derecha.
    paddingTop: espacio.s, // Relleno de arriba.
    paddingHorizontal: espacio.l, // Relleno de los lados.
    gap: espacio.m, // Separación entre partes.
    width: '100%', // Todo el ancho...
    maxWidth: anchoMaximo, // ...hasta un máximo (tablets y ordenador).
    alignSelf: 'center', // Centrada.
  },
  // Cabecera con los dos botones a los lados y el título en medio.
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espacio.s },
  // Título de la hoja.
  titulo: { flex: 1, textAlign: 'center', fontSize: tipografia.subtitulo, fontWeight: '700', color: c.texto },
}));
