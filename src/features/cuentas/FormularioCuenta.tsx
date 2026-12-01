// =============================================================================
// FORMULARIO DE CUENTA
// -----------------------------------------------------------------------------
// Sirve para crear una cuenta nueva o editar una existente. Se abre como
// ventana (modal) desde la página de Inicio.
//   - Ruta /cuenta/nueva → crear.
//   - Ruta /cuenta/<id>  → editar la cuenta con ese id.
// =============================================================================

// Navegación: router para volver atrás, Stack para el título y el hook de parámetros.
import { router, Stack, useLocalSearchParams } from 'expo-router';
// useState guarda lo que el usuario va escribiendo.
import { useState } from 'react';
// Componentes básicos de React Native.
import { Pressable, StyleSheet, Text, View } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { CampoTexto } from '@/compartido/componentes/CampoTexto';
import { Icono } from '@/compartido/componentes/Icono';
import { Pantalla } from '@/compartido/componentes/Pantalla';
import { SelectorOpciones } from '@/compartido/componentes/SelectorOpciones';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Funciones de formato de importes.
import { importeATexto, parsearImporte, simboloMoneda } from '@/compartido/formato';
// Tema visual.
import { colores, espacio, estilosTexto, radio } from '@/compartido/tema';
// Utilidades: crear ids y pedir confirmación.
import { confirmar, crearId } from '@/compartido/utilidades';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Tipos y listas de cuentas.
import { COLORES_CUENTA, TIPOS_CUENTA, type TipoCuenta } from './tipos';

// Componente del formulario.
export default function FormularioCuenta() {
  // Leemos el parámetro "id" de la ruta ('nueva' o el id de la cuenta).
  const { id } = useLocalSearchParams<{ id: string }>();
  // Lista de cuentas.
  const cuentas = useAlmacen((estado) => estado.cuentas);
  // Moneda elegida, para mostrar su símbolo.
  const moneda = useAlmacen((estado) => estado.moneda);
  // Acción para guardar una cuenta.
  const guardarCuenta = useAlmacen((estado) => estado.guardarCuenta);
  // Acción para eliminar una cuenta.
  const eliminarCuenta = useAlmacen((estado) => estado.eliminarCuenta);
  // Si estamos editando, esta es la cuenta original (si no, undefined).
  const existente = cuentas.find((cuenta) => cuenta.id === id);

  // Estado de cada campo, con su valor inicial (el de la cuenta o uno vacío).
  const [nombre, setNombre] = useState(existente?.nombre ?? ''); // Nombre.
  const [banco, setBanco] = useState(existente?.banco ?? ''); // Banco.
  const [tipo, setTipo] = useState<TipoCuenta>(existente?.tipo ?? 'corriente'); // Tipo.
  const [saldo, setSaldo] = useState(existente ? importeATexto(existente.saldo) : ''); // Saldo como texto.
  // Color: el de la cuenta, o uno distinto para cada cuenta nueva.
  const [color, setColor] = useState(existente?.color ?? COLORES_CUENTA[cuentas.length % COLORES_CUENTA.length]);
  // Indica si el usuario ya intentó guardar (para mostrar errores solo a partir de entonces).
  const [intentado, setIntentado] = useState(false);

  // Error del nombre: obligatorio.
  const errorNombre = nombre.trim() === '' ? 'Escribe un nombre para la cuenta' : null;
  // Convertimos el saldo escrito en número (vacío cuenta como 0).
  const saldoNumero = saldo.trim() === '' ? 0 : parsearImporte(saldo);
  // Error del saldo: debe ser un número válido.
  const errorSaldo = saldoNumero === null ? 'Escribe un importe válido, por ejemplo 1250,50' : null;

  // Se ejecuta al pulsar "Guardar".
  function guardar() {
    // Marcamos que se ha intentado guardar, para mostrar errores.
    setIntentado(true);
    // Si hay algún error, no guardamos.
    if (errorNombre || saldoNumero === null) return;
    // Guardamos la cuenta (con su id si existía o con uno nuevo).
    guardarCuenta({
      id: existente?.id ?? crearId(), // Id.
      nombre: nombre.trim(), // Nombre sin espacios sobrantes.
      banco: banco.trim(), // Banco sin espacios sobrantes.
      tipo, // Tipo elegido.
      saldo: saldoNumero, // Saldo como número.
      color, // Color elegido.
    });
    // Cerramos el formulario y volvemos a la pantalla anterior.
    router.back();
  }

  // Se ejecuta al pulsar "Eliminar cuenta".
  async function eliminar() {
    // Solo se puede eliminar una cuenta que exista.
    if (!existente) return;
    // Pedimos confirmación al usuario.
    const aceptado = await confirmar(
      'Eliminar cuenta', // Título.
      `¿Seguro que quieres eliminar «${existente.nombre}»? Los movimientos que la usaban se conservan, pero sin cuenta asociada.`, // Mensaje.
    );
    // Si no acepta, no hacemos nada.
    if (!aceptado) return;
    // Eliminamos la cuenta.
    eliminarCuenta(existente.id);
    // Volvemos atrás.
    router.back();
  }

  // Dibujamos el formulario.
  return (
    // Pantalla con scroll.
    <Pantalla>
      {/* Título de la ventana según si creamos o editamos. */}
      <Stack.Screen options={{ title: existente ? 'Editar cuenta' : 'Nueva cuenta' }} />
      {/* Tarjeta con los campos. */}
      <Tarjeta>
        {/* Campo del nombre. */}
        <CampoTexto
          etiqueta="Nombre"
          valor={nombre}
          onCambiar={setNombre}
          placeholder="Ej.: Cuenta nómina"
          error={intentado ? errorNombre : null}
        />
        {/* Campo del banco. */}
        <CampoTexto etiqueta="Banco (opcional)" valor={banco} onCambiar={setBanco} placeholder="Ej.: BBVA, Santander, ING..." />
        {/* Selector del tipo de cuenta. */}
        <SelectorOpciones
          etiqueta="Tipo de cuenta"
          opciones={TIPOS_CUENTA.map((t) => ({ valor: t.valor, etiqueta: t.etiqueta, icono: t.icono, color: t.color }))}
          valor={tipo}
          onCambiar={setTipo}
        />
        {/* Campo del saldo actual. */}
        <CampoTexto
          etiqueta="Saldo actual"
          valor={saldo}
          onCambiar={setSaldo}
          placeholder="0,00"
          teclado="decimal-pad"
          sufijo={simboloMoneda(moneda)}
          error={intentado ? errorSaldo : null}
          ayuda="El dinero que hay ahora mismo en la cuenta. Puedes corregirlo cuando quieras."
        />
        {/* Selector de color. */}
        <View style={estilos.colores}>
          {/* Un círculo pulsable por color. */}
          {COLORES_CUENTA.map((opcion) => (
            // Círculo de color; si está elegido, muestra una marca.
            <Pressable
              key={opcion} // Clave única.
              onPress={() => setColor(opcion)} // Al tocar, elegimos ese color.
              accessibilityLabel={`Color ${opcion}`} // Descripción para lectores de pantalla.
              style={[estilos.circulo, { backgroundColor: opcion }]} // Círculo del color.
            >
              {/* Marca de "elegido". */}
              {opcion === color ? <Icono nombre="checkmark" color={colores.blanco} /> : null}
            </Pressable>
          ))}
        </View>
      </Tarjeta>
      {/* Botón de guardar. */}
      <Boton titulo="Guardar" icono="checkmark" onPress={guardar} />
      {/* Botón de eliminar, solo si estamos editando. */}
      {existente ? <Boton titulo="Eliminar cuenta" icono="trash-outline" variante="peligro" onPress={eliminar} /> : null}
      {/* Nota aclaratoria sobre la privacidad. */}
      <View style={estilos.nota}>
        {/* Icono de candado. */}
        <Icono nombre="lock-closed-outline" tamano={16} color={colores.textoSecundario} />
        {/* Texto de la nota. */}
        <Text style={[estilosTexto.secundario, estilos.flexible]}>
          Tus datos se guardan solo en este dispositivo. La app nunca te pedirá las claves de tu banco.
        </Text>
      </View>
    </Pantalla>
  );
}

// Estilos del formulario.
const estilos = StyleSheet.create({
  // Fila de círculos de color.
  colores: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.m },
  // Círculo de color.
  circulo: { width: 36, height: 36, borderRadius: radio.total, alignItems: 'center', justifyContent: 'center' },
  // Fila de la nota.
  nota: { flexDirection: 'row', gap: espacio.s, alignItems: 'flex-start' },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1 },
});
