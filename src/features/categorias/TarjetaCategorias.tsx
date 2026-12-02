// =============================================================================
// TARJETA "TUS CATEGORÍAS" (AJUSTES)
// -----------------------------------------------------------------------------
// Lista las categorías propias que ha creado el usuario (de gasto y de
// ingreso). Al tocar una se abre para cambiarla o borrarla. Los botones de
// abajo crean una nueva categoría de gasto o de ingreso.
// =============================================================================

// Navegación.
import { router } from 'expo-router';
// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { FilaLista } from '@/compartido/componentes/Listas';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Tema visual.
import { crearEstilos, espacio, useTema } from '@/compartido/tema';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Tipo de movimiento.
import type { TipoMovimiento } from '@/features/movimientos/tipos';

// Abre el formulario de una categoría nueva del tipo indicado.
function nueva(tipo: TipoMovimiento) {
  // Navegamos a /categoria/nueva?tipo=...
  router.push({ pathname: '/categoria/[id]', params: { id: 'nueva', tipo } });
}

// Componente TarjetaCategorias.
export function TarjetaCategorias() {
  // Textos del modo actual.
  const { texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Categorías propias.
  const propias = useAlmacen((estado) => estado.categoriasPropias);
  // Dibujamos la tarjeta.
  return (
    <Tarjeta titulo="Tus categorías" icono="pricetags-outline">
      {/* Explicación o lista. */}
      {propias.length === 0 ? (
        <Text style={texto.secundario}>
          Crea tus propias categorías de gasto o de ingreso con un icono de la galería (por ejemplo, «Fiestas» con el icono +18).
        </Text>
      ) : (
        propias.map((c) => (
          <FilaLista
            key={c.id} // Clave única.
            icono={c.icono} // Icono.
            colorIcono={c.color} // Color.
            titulo={c.nombre} // Nombre.
            subtitulo={c.tipo === 'gasto' ? 'Gasto' : 'Ingreso'} // Tipo.
            onPress={() => router.push({ pathname: '/categoria/[id]', params: { id: c.id } })} // Editar.
          />
        ))
      )}
      {/* Botones para crear. */}
      <View style={estilos.botones}>
        <Boton titulo="Nueva de gasto" icono="add" variante="secundario" compacto onPress={() => nueva('gasto')} />
        <Boton titulo="Nueva de ingreso" icono="add" variante="secundario" compacto onPress={() => nueva('ingreso')} />
      </View>
    </Tarjeta>
  );
}

// Estilos de la tarjeta.
const useEstilos = crearEstilos(() => ({
  // Fila de botones que salta de línea si no cabe.
  botones: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
}));
