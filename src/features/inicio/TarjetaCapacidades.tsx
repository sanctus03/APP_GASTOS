// =============================================================================
// TARJETA "TU CAPACIDAD ESTE MES" (INICIO)
// -----------------------------------------------------------------------------
// Va debajo del gráfico "Cómo se reparte tu dinero". Con el sueldo y el reparto
// elegido en Configuración, resume las tres capacidades del mes en curso:
//   - Gasto:     lo que te queda para el día a día (y cuánto llevas gastado).
//   - Ahorro:    lo que deberías apartar este mes para ahorrar.
//   - Inversión: lo que deberías destinar este mes a invertir.
// Si has creado secciones propias (por ejemplo, "Viajes" dentro de ahorro),
// aparecen debajo de su grupo con su parte.
// =============================================================================

// Navegación entre pantallas.
import { router } from 'expo-router';
// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Componentes compartidos.
import { BarraProgreso } from '@/compartido/componentes/Barras';
import { Boton } from '@/compartido/componentes/Boton';
import { Icono } from '@/compartido/componentes/Icono';
import { Separador } from '@/compartido/componentes/Listas';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Nombre del mes.
import { nombreMes } from '@/compartido/fechas';
// Formato de porcentajes.
import { porcentajeATexto } from '@/compartido/formato';
// Tema visual.
import { crearEstilos, espacio, radio, tipografia, useTema } from '@/compartido/tema';
// Formato de dinero.
import { useMoneda } from '@/datos/useMoneda';
// Colores del reparto.
import { colorGrupo, colorSeccion } from '@/features/reparto/aspecto';
// Porcentaje de cada grupo.
import { porcentajesPorGrupo } from '@/features/reparto/calculos';
// Información de los grupos y tipos del reparto.
import { infoGrupo, type GrupoReparto, type Reparto } from '@/features/reparto/tipos';
// Resultado del cálculo del mes.
import type { ResumenMes } from '@/features/resumen/capacidad';
// Aspecto del estado del mes (vas bien, justo...).
import { aspectoEstado } from '@/features/resumen/TarjetaCapacidad';

// Propiedades de la tarjeta.
interface Props {
  resumen: ResumenMes; // Cálculo del mes en curso.
  reparto: Reparto; // Secciones del reparto.
}

// Componente de la tarjeta.
export function TarjetaCapacidades({ resumen, reparto }: Props) {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Aspecto del estado del mes.
  const estado = aspectoEstado(resumen.estado, colores);
  // Porcentaje total de cada grupo.
  const porcentajes = porcentajesPorGrupo(reparto);
  // Nombre del mes sin el año ("Diciembre 2026" → "diciembre").
  const mes = nombreMes(resumen.mes).split(' ')[0].toLowerCase();

  // Sin ingresos no se puede calcular nada: invitamos a apuntar el sueldo.
  if (resumen.estado === 'sin-ingresos') {
    // Tarjeta con explicación y botón.
    return (
      <Tarjeta titulo="Tu capacidad este mes" icono="speedometer-outline">
        {/* Explicación. */}
        <Text style={texto.secundario}>
          Apunta tu sueldo u otros ingresos en la pestaña Plan y aquí verás cuánto puedes gastar, ahorrar e invertir en {mes}.
        </Text>
        {/* Botón para ir al plan. */}
        <Boton titulo="Ir al plan mensual" icono="calendar-outline" variante="secundario" onPress={() => router.navigate('/plan')} />
      </Tarjeta>
    );
  }

  // Secciones propias de un grupo, solo si el grupo tiene más de una sección.
  function detalleGrupo(grupo: GrupoReparto) {
    // Secciones del grupo.
    const secciones = reparto.filter((s) => s.grupo === grupo);
    // Si solo hay una, no hace falta desglosar.
    if (secciones.length < 2) return null;
    // Una fila pequeña por sección.
    return (
      <View style={estilos.detalle}>
        {secciones.map((s) => (
          // Fila: punto de color, nombre y dinero.
          <View key={s.id} style={estilos.filaDetalle}>
            {/* Punto con el color de la sección. */}
            <View style={[estilos.punto, { backgroundColor: colorSeccion(s, colores) }]} />
            {/* Nombre y porcentaje. */}
            <Text style={[texto.secundario, estilos.flexible]} numberOfLines={1}>
              {s.nombre} · {porcentajeATexto(s.porcentaje)}
            </Text>
            {/* Dinero de la sección. */}
            <Text style={texto.secundario}>{dinero(resumen.objetivosPorSeccion.find((o) => o.id === s.id)?.importe ?? 0)}</Text>
          </View>
        ))}
      </View>
    );
  }

  // Una fila de grupo: icono, nombre, explicación y cifra.
  function filaGrupo(grupo: GrupoReparto, cifra: number, explicacion: string, colorCifra?: string) {
    // Información del grupo (nombre e icono).
    const info = infoGrupo(grupo);
    // Color del grupo.
    const color = colorGrupo(grupo, colores);
    // Devolvemos la fila.
    return (
      <View style={estilos.fila}>
        {/* Circulito con el icono del grupo. */}
        <View style={[estilos.circulo, { backgroundColor: color + '22' }]}>
          <Icono nombre={info.icono} tamano={18} color={color} />
        </View>
        {/* Nombre y explicación. */}
        <View style={estilos.flexible}>
          {/* Nombre del grupo con su porcentaje. */}
          <Text style={[texto.normal, estilos.nombre]}>
            {info.etiqueta} · {porcentajeATexto(porcentajes[grupo])}
          </Text>
          {/* Explicación. */}
          <Text style={texto.secundario}>{explicacion}</Text>
        </View>
        {/* Cifra a la derecha. */}
        <Text style={[estilos.cifra, colorCifra ? { color: colorCifra } : null]} numberOfLines={1}>
          {dinero(cifra)}
        </Text>
      </View>
    );
  }

  // ¿Queda dinero para el día a día?
  const quedaDinero = resumen.disponible >= 0;

  // Dibujamos la tarjeta.
  return (
    <Tarjeta
      titulo="Tu capacidad este mes"
      icono="speedometer-outline"
      // Etiqueta con el estado del mes (vas bien, justo...).
      derecha={
        <View style={[estilos.etiqueta, { backgroundColor: estado.fondo }]}>
          <Icono nombre={estado.icono} tamano={14} color={estado.color} />
          <Text style={[estilos.textoEtiqueta, { color: estado.color }]}>{estado.texto}</Text>
        </View>
      }
    >
      {/* Gasto: lo que queda para el día a día. */}
      {filaGrupo(
        'gasto',
        Math.abs(resumen.disponible),
        quedaDinero
          ? `Te queda para el día a día de ${dinero(Math.max(0, resumen.capacidadGastoVariable))}`
          : 'Te has pasado del presupuesto del día a día',
        quedaDinero ? undefined : colores.gasto,
      )}
      {/* Barra con lo ya gastado del día a día. */}
      <View style={estilos.barra}>
        <BarraProgreso
          proporcion={Math.min(1, resumen.proporcionConsumida)} // Parte gastada (máximo la barra llena).
          color={estado.color} // Color según el estado.
          alto={6} // Alto de la barra.
        />
        {/* Texto bajo la barra: gastado y, si aplica, cuánto al día. */}
        <Text style={[texto.secundario, estilos.textoBarra]}>
          Llevas {dinero(resumen.gastosVariables)} gastados
          {resumen.disponiblePorDia !== null && quedaDinero ? ` · ${dinero(resumen.disponiblePorDia)} al día` : ''}
        </Text>
      </View>
      {/* Desglose de las secciones de gasto (si hay más de una). */}
      {detalleGrupo('gasto')}
      {/* Separador. */}
      <Separador />
      {/* Ahorro: objetivo del mes. */}
      {filaGrupo('ahorro', resumen.objetivoAhorro, `Para apartar en ${mes}`)}
      {/* Desglose del ahorro (por ejemplo, "Viajes"). */}
      {detalleGrupo('ahorro')}
      {/* Separador. */}
      <Separador />
      {/* Inversión: objetivo del mes. */}
      {filaGrupo('inversion', resumen.objetivoInversion, `Para invertir en ${mes}`)}
      {/* Desglose de la inversión. */}
      {detalleGrupo('inversion')}
      {/* Enlaces: ver el resumen completo o cambiar el reparto. */}
      <View style={estilos.enlaces}>
        <Boton titulo="Ver resumen" icono="pie-chart-outline" variante="texto" compacto onPress={() => router.navigate('/resumen')} />
        <Boton titulo="Cambiar reparto" icono="options-outline" variante="texto" compacto onPress={() => router.navigate('/configuracion')} />
      </View>
    </Tarjeta>
  );
}

// Estilos de la tarjeta (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Etiqueta del estado (pastilla de color).
  etiqueta: {
    flexDirection: 'row', // Icono y texto en fila.
    alignItems: 'center', // Centrados.
    gap: 4, // Separación.
    borderRadius: radio.total, // Forma de píldora.
    paddingVertical: 3, // Relleno vertical.
    paddingHorizontal: espacio.s, // Relleno horizontal.
  },
  // Texto de la etiqueta.
  textoEtiqueta: { fontSize: tipografia.pequeno, fontWeight: '700' },
  // Fila de un grupo.
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.m },
  // Circulito del icono.
  circulo: { width: 38, height: 38, borderRadius: radio.total, alignItems: 'center', justifyContent: 'center' },
  // Elemento que ocupa el espacio libre.
  flexible: { flex: 1 },
  // Nombre del grupo.
  nombre: { fontWeight: '700' },
  // Cifra del grupo.
  cifra: { fontSize: tipografia.subtitulo + 1, fontWeight: '800', color: c.texto, letterSpacing: -0.2 },
  // Barra de lo gastado (alineada con el texto, no con el icono).
  barra: { marginLeft: 38 + espacio.m, gap: espacio.xs },
  // Texto bajo la barra.
  textoBarra: { fontSize: tipografia.pequeno },
  // Desglose de secciones (alineado con el texto).
  detalle: { marginLeft: 38 + espacio.m, gap: 2 },
  // Fila del desglose.
  filaDetalle: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  // Punto de color del desglose.
  punto: { width: 8, height: 8, borderRadius: 4 },
  // Fila de enlaces.
  enlaces: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', marginTop: -espacio.xs },
}));
