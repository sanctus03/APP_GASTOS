// =============================================================================
// FORMULARIO DE CATEGORÍA PROPIA (CREAR, EDITAR O BORRAR)
// -----------------------------------------------------------------------------
// Se abre como ventana desde Ajustes (apartado Categorías) o desde el
// formulario de un gasto o ingreso ("Nueva categoría"). Pide:
//   - Si es de gasto o de ingreso (solo al crearla).
//   - El nombre (por ejemplo, "Fiestas").
//   - Un icono de la galería: solo salen los que no usa otra categoría
//     (por ejemplo, el +18).
//   - Un color.
// Arriba se ve cómo quedará. Al guardar se vuelve a la pantalla anterior.
// Dirección: /categoria/nueva?tipo=gasto o /categoria/<id>.
// =============================================================================

// Navegación.
import { router, Stack, useLocalSearchParams } from 'expo-router';
// useState guarda lo que se va escribiendo.
import { useState } from 'react';
// Componentes básicos de React Native.
import { Pressable, Text, View, type ViewStyle } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { CampoTexto } from '@/compartido/componentes/CampoTexto';
import { Icono, type NombreIcono } from '@/compartido/componentes/Icono';
import { Pantalla } from '@/compartido/componentes/Pantalla';
import { SelectorOpciones } from '@/compartido/componentes/SelectorOpciones';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Tema visual.
import { BRILLO_TECLA, canica, crearEstilos, espacio, radio, REFLEJO_LENTE, sombraLente, sombraTecla, useTema } from '@/compartido/tema';
// Confirmación antes de borrar.
import { confirmar } from '@/compartido/utilidades';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Categorías de la app (para saber qué iconos y nombres están en uso).
import { CATEGORIAS } from '@/features/movimientos/categorias';
// Tipo de movimiento.
import type { TipoMovimiento } from '@/features/movimientos/tipos';
// Galería de iconos y colores.
import { COLORES_CATEGORIA, crearIdCategoria, iconosLibres, limpiarNombre, nombreRepetido } from './galeria';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Componente de la pantalla.
export default function FormularioCategoria() {
  // Id de la categoría ('nueva' para crear) y tipo propuesto.
  const { id, tipo: tipoInicial } = useLocalSearchParams<{ id: string; tipo?: string }>();
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Categorías propias guardadas.
  const propias = useAlmacen((estado) => estado.categoriasPropias);
  // Acciones del almacén.
  const guardarCategoria = useAlmacen((estado) => estado.guardarCategoria);
  const eliminarCategoria = useAlmacen((estado) => estado.eliminarCategoria);
  // Categoría que se edita (si existe).
  const existente = propias.find((c) => c.id === id) ?? null;
  // Todas las categorías (de la app y propias).
  const todas = [...CATEGORIAS, ...propias];
  // Iconos que se pueden elegir (los que no usa otra categoría).
  const libres = iconosLibres(todas, existente);

  // Datos del formulario (empiezan con los de la categoría o con valores por defecto).
  const [tipo, setTipo] = useState<TipoMovimiento>(existente?.tipo ?? (tipoInicial === 'ingreso' ? 'ingreso' : 'gasto')); // Tipo.
  const [nombre, setNombre] = useState(existente?.nombre ?? ''); // Nombre.
  const [icono, setIcono] = useState<NombreIcono | null>(existente?.icono ?? libres[0] ?? null); // Icono.
  const [color, setColor] = useState(existente?.color ?? COLORES_CATEGORIA[0]); // Color.

  // Nombre limpio.
  const limpio = limpiarNombre(nombre);
  // ¿Ya existe otra categoría del mismo tipo con ese nombre?
  const repetido = limpio !== '' && nombreRepetido(todas, limpio, tipo, existente?.id);
  // ¿Se puede guardar?
  const valido = limpio !== '' && !repetido && icono !== null;

  // Guarda la categoría y vuelve atrás.
  function guardar() {
    // Sin datos válidos no se guarda.
    if (!valido || !icono) return;
    // Guardamos (nueva o editada).
    guardarCategoria({ id: existente?.id ?? crearIdCategoria(), nombre: limpio, icono, color, tipo, propia: true });
    // Volvemos a la pantalla anterior.
    router.back();
  }

  // Borra la categoría tras confirmar.
  async function borrar() {
    // Solo si existe.
    if (!existente) return;
    // Pedimos confirmación.
    const aceptado = await confirmar(
      t('Borrar categoría'), // Título.
      t('Los movimientos de «{0}» pasarán a «{1}».', existente.nombre, existente.tipo === 'gasto' ? t('Otros gastos') : t('Otros ingresos')), // Mensaje.
      t('Borrar'), // Botón.
    );
    // Si acepta, la borramos y volvemos.
    if (aceptado) {
      // Borrado.
      eliminarCategoria(existente.id);
      // Volvemos.
      router.back();
    }
  }

  // Dibujamos el formulario.
  return (
    <Pantalla>
      {/* Título de la ventana. */}
      <Stack.Screen options={{ title: existente ? t('Editar categoría') : t('Nueva categoría') }} />

      {/* Vista previa: icono con su color y el nombre. */}
      <View style={estilos.vista}>
        <View style={[estilos.circuloGrande, { backgroundColor: color + '22', boxShadow: sombraLente(colores, color) } as ViewStyle]}>
          {icono ? <Icono nombre={icono} tamano={34} color={color} /> : null}
        </View>
        <Text style={[texto.subtitulo, estilos.centrado]} numberOfLines={1}>
          {limpio || t('Nombre de la categoría')}
        </Text>
        <Text style={texto.secundario}>{tipo === 'gasto' ? t('Categoría de gasto') : t('Categoría de ingreso')}</Text>
      </View>

      {/* Tipo y nombre. */}
      <Tarjeta>
        {/* Gasto o ingreso (solo al crearla). */}
        {!existente ? (
          <SelectorOpciones<TipoMovimiento>
            etiqueta={t('Tipo')}
            opciones={[
              { valor: 'gasto', etiqueta: t('Gasto'), icono: 'arrow-up' }, // Gasto.
              { valor: 'ingreso', etiqueta: t('Ingreso'), icono: 'arrow-down' }, // Ingreso.
            ]}
            valor={tipo}
            onCambiar={setTipo}
          />
        ) : null}
        {/* Nombre. */}
        <CampoTexto
          etiqueta={t('Nombre')}
          valor={nombre}
          onCambiar={setNombre}
          placeholder={t('Por ejemplo: Fiestas')}
          error={repetido ? t('Ya tienes una categoría con ese nombre') : null}
        />
      </Tarjeta>

      {/* Galería de iconos libres. */}
      <Tarjeta titulo={t('Icono')} icono="apps-outline">
        <Text style={texto.secundario}>{t('Solo aparecen los iconos que no usa ninguna otra categoría.')}</Text>
        <View style={estilos.rejilla}>
          {libres.map((opcion) => {
            // ¿Es el elegido?
            const elegido = opcion === icono;
            // Botón del icono.
            return (
              <Pressable
                key={opcion} // Clave única.
                onPress={() => setIcono(opcion)} // Elegirlo.
                accessibilityRole="button" // Botón.
                accessibilityLabel={t('Icono {0}', opcion.replace('mi:', ''))} // Texto leído.
                accessibilityState={{ selected: elegido }} // ¿Elegido?
                style={({ pressed }) => [
                  estilos.opcionIcono, // Base.
                  elegido && { borderColor: color, backgroundColor: color + '1F', boxShadow: sombraTecla(colores, color) }, // Resaltado con el color elegido (canto teñido).
                  pressed && estilos.pulsado, // Al pulsar.
                ]}
              >
                <Icono nombre={opcion} tamano={22} color={elegido ? color : colores.textoSecundario} />
              </Pressable>
            );
          })}
        </View>
      </Tarjeta>

      {/* Colores. */}
      <Tarjeta titulo={t('Color')} icono="color-palette-outline">
        <View style={estilos.rejilla}>
          {COLORES_CATEGORIA.map((opcion) => {
            // ¿Es el elegido?
            const elegido = opcion === color;
            // Círculo de color.
            return (
              <Pressable
                key={opcion} // Clave única.
                onPress={() => setColor(opcion)} // Elegirlo.
                accessibilityRole="button" // Botón.
                accessibilityLabel={t('Color {0}', opcion)} // Texto leído.
                accessibilityState={{ selected: elegido }} // ¿Elegido?
                style={[estilos.opcionColor, { backgroundColor: opcion }, elegido && { borderColor: colores.texto }]} // Estilo.
              >
                {elegido ? <Icono nombre="checkmark" tamano={18} color={colores.blanco} /> : null}
              </Pressable>
            );
          })}
        </View>
      </Tarjeta>

      {/* Guardar y borrar. */}
      <Boton titulo={existente ? t('Guardar cambios') : t('Crear categoría')} icono="checkmark" deshabilitado={!valido} onPress={guardar} />
      {existente ? <Boton titulo={t('Borrar categoría')} icono="trash-outline" variante="peligro" onPress={borrar} /> : null}
    </Pantalla>
  );
}

// Estilos del formulario (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Vista previa centrada.
  vista: { alignItems: 'center', gap: espacio.xs, paddingVertical: espacio.s },
  // Círculo grande del icono: una lente de cristal del color elegido.
  circuloGrande: { width: 72, height: 72, borderRadius: radio.total, alignItems: 'center', justifyContent: 'center', backgroundImage: REFLEJO_LENTE },
  // Texto centrado.
  centrado: { textAlign: 'center' },
  // Rejilla que salta de línea.
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  // Botón de un icono: una tecla de cristal en relieve.
  opcionIcono: {
    width: 46, // Ancho.
    height: 46, // Alto.
    borderRadius: radio.m, // Esquinas.
    borderWidth: 1.5, // Borde.
    borderColor: c.cristalBorde, // Canto luminoso.
    backgroundColor: c.cristal, // Cristal.
    backgroundImage: BRILLO_TECLA, // Franja de luz arriba.
    boxShadow: sombraTecla(c, c.textoSecundario), // Relieve con canto gris.
    alignItems: 'center', // Centrado.
    justifyContent: 'center', // Centrado.
  },
  // Al pulsar: se hunde.
  pulsado: { opacity: 0.85, transform: [{ translateY: 2 }] },
  // Círculo de un color: una canica de cristal de ese color (reflejo arriba y sombra corta).
  opcionColor: {
    width: 36, // Ancho.
    height: 36, // Alto.
    borderRadius: radio.total, // Redondo.
    borderWidth: 3, // Aro (se ve al elegirlo).
    borderColor: 'transparent', // Sin aro si no está elegido.
    alignItems: 'center', // Centrado.
    justifyContent: 'center', // Centrado.
    ...canica(c), // Reflejo de canica, borde de abajo oscuro y sombra.
  },
}));
