// =============================================================================
// INICIO A TU GUSTO · HOJA «PERSONALIZAR INICIO»
// -----------------------------------------------------------------------------
// Hoja que sube desde abajo con todos los bloques de Inicio en su orden. En
// cada uno: subir, bajar y mostrar u ocultar. Los cambios se ven al momento y
// se guardan en el dispositivo (cifrados, con el resto de los datos).
// El bloque «Inversión y asistente» no se puede ocultar: es el único acceso al
// asistente. «Restablecer» vuelve al orden de fábrica.
// =============================================================================

// Componentes básicos de React Native.
import { Pressable, Text, View } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { GemaIcono } from '@/compartido/componentes/GemaIcono';
import { HojaInferior } from '@/compartido/componentes/HojaInferior';
import { Icono, type NombreIcono } from '@/compartido/componentes/Icono';
// Traducción de los textos.
import { t } from '@/compartido/idioma/traducir';
// Tema visual.
import { crearEstilos, espacio, radio, superficieCristal, useTema } from '@/compartido/tema';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Diseño de Inicio.
import { cambiarVisible, DISENO_INICIAL, infoBloque, leerDiseno, moverBloque } from './diseno';
// ¿Está abierta la hoja?
import { usePersonalizarInicio } from './personalizar';

// Componente de la hoja.
export function HojaPersonalizarInicio() {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos.
  const estilos = useEstilos();
  // ¿Está abierta? y cómo cerrarla.
  const abierta = usePersonalizarInicio((estado) => estado.abierta);
  const cerrar = usePersonalizarInicio((estado) => estado.cerrar);
  // Diseño guardado (limpio) y la acción de cambiarlo.
  const diseno = leerDiseno(useAlmacen((estado) => estado.inicio));
  const cambiarDisenoInicio = useAlmacen((estado) => estado.cambiarDisenoInicio);

  // Dibujamos la hoja.
  return (
    <HojaInferior visible={abierta} titulo={t('Personalizar Inicio')} onCerrar={cerrar} onAceptar={cerrar}>
      {/* Explicación. */}
      <Text style={texto.secundario}>{t('Ordena los bloques con las flechas y oculta los que no uses.')}</Text>
      {/* Bloques en su orden. */}
      <View style={estilos.lista}>
        {diseno.orden.map((id, indice) => {
          // Datos del bloque.
          const info = infoBloque(id);
          // ¿Se ve?
          const visible = !diseno.ocultos.includes(id);
          // Fila del bloque.
          return (
            <View key={id} style={[estilos.fila, !visible && estilos.apagada]}>
              {/* Icono y textos. */}
              <GemaIcono icono={info.icono} color={visible ? colores.primario : colores.textoSecundario} tamano={34} />
              <View style={estilos.flexible}>
                <Text style={[texto.normal, estilos.fuerte]} numberOfLines={1}>
                  {info.nombre}
                </Text>
                <Text style={texto.secundario} numberOfLines={2}>
                  {info.detalle}
                </Text>
              </View>
              {/* Subir y bajar. */}
              <BotonRedondo
                icono="chevron-up" // Flecha arriba.
                etiqueta={t('Subir «{0}»', info.nombre)} // Texto leído.
                deshabilitado={indice === 0} // El primero no sube.
                onPress={() => cambiarDisenoInicio(moverBloque(diseno, id, -1))} // Sube.
              />
              <BotonRedondo
                icono="chevron-down" // Flecha abajo.
                etiqueta={t('Bajar «{0}»', info.nombre)} // Texto leído.
                deshabilitado={indice === diseno.orden.length - 1} // El último no baja.
                onPress={() => cambiarDisenoInicio(moverBloque(diseno, id, 1))} // Baja.
              />
              {/* Mostrar u ocultar (los fijos llevan un candado). */}
              <BotonRedondo
                icono={info.fijo ? 'lock-closed-outline' : visible ? 'eye-outline' : 'eye-off-outline'} // Ojo o candado.
                etiqueta={info.fijo ? t('«{0}» siempre se ve', info.nombre) : visible ? t('Ocultar «{0}»', info.nombre) : t('Mostrar «{0}»', info.nombre)} // Texto leído.
                deshabilitado={info.fijo} // Los fijos no se ocultan.
                activo={visible && !info.fijo} // Resaltado si se ve.
                onPress={() => cambiarDisenoInicio(cambiarVisible(diseno, id, !visible))} // Cambia.
              />
            </View>
          );
        })}
      </View>
      {/* Volver al orden de fábrica. */}
      <Boton titulo={t('Restablecer')} icono="refresh" variante="texto" compacto onPress={() => cambiarDisenoInicio(DISENO_INICIAL)} />
    </HojaInferior>
  );
}

// Botón redondo pequeño con un icono.
function BotonRedondo({
  icono,
  etiqueta,
  deshabilitado,
  activo,
  onPress,
}: {
  icono: NombreIcono; // Icono.
  etiqueta: string; // Texto leído.
  deshabilitado?: boolean; // ¿Apagado?
  activo?: boolean; // ¿Resaltado?
  onPress: () => void; // Al tocarlo.
}) {
  // Colores del modo actual.
  const { colores } = useTema();
  // Estilos.
  const estilos = useEstilos();
  // Dibujamos el botón.
  return (
    <Pressable
      onPress={onPress} // Acción.
      disabled={deshabilitado} // Apagado.
      accessibilityRole="button" // Botón.
      accessibilityLabel={etiqueta} // Texto leído.
      accessibilityState={{ disabled: deshabilitado }} // Estado.
      hitSlop={4} // Zona de toque algo mayor.
      style={({ pressed }) => [estilos.boton, deshabilitado && estilos.apagado, pressed && estilos.pulsado]} // Aspecto.
    >
      <Icono nombre={icono} tamano={18} color={activo ? colores.primario : colores.texto} />
    </Pressable>
  );
}

// Estilos (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Lista de bloques.
  lista: { gap: espacio.s },
  // Fila de un bloque.
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.s, paddingVertical: espacio.xs },
  // Fila de un bloque oculto: más apagada.
  apagada: { opacity: 0.55 },
  // Ocupa el espacio sobrante.
  flexible: { flex: 1, minWidth: 0 },
  // Texto en negrita.
  fuerte: { fontWeight: '700' },
  // Botón redondo de cristal.
  boton: { ...superficieCristal(c), width: 36, height: 36, borderRadius: radio.total, alignItems: 'center', justifyContent: 'center' },
  // Botón apagado.
  apagado: { opacity: 0.35 },
  // Al pulsar.
  pulsado: { transform: [{ scale: 0.94 }] },
}));
