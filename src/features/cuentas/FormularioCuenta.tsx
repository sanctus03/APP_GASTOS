// =============================================================================
// FORMULARIO DE CUENTA
// -----------------------------------------------------------------------------
// Sirve para crear una cuenta nueva o editar una existente. Se abre como
// ventana (modal) desde la página de Inicio o desde la pantalla de la cuenta.
//   - Ruta /editar-cuenta/nueva → crear.
//   - Ruta /editar-cuenta/<id>  → editar la cuenta con ese id.
// Según el tipo de cuenta, también pide la TAE (cuentas remuneradas) o la
// rentabilidad esperada (cuentas de inversión).
// =============================================================================

// Navegación: router para volver atrás, Stack para el título y el hook de parámetros.
import { router, Stack, useLocalSearchParams } from 'expo-router';
// useState guarda lo que el usuario va escribiendo.
import { useState } from 'react';
// Componentes básicos de React Native.
import { Pressable, Text, View } from 'react-native';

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
import { crearEstilos, espacio, radio, useTema } from '@/compartido/tema';
// Utilidades: crear ids y pedir confirmación.
import { confirmar, crearId } from '@/compartido/utilidades';
// Fechas: hoy y sumar días.
import { hoyTexto, sumarDias } from '@/compartido/fechas';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Campos de cuenta remunerada e inversión.
import { admiteTae, CamposRendimiento } from './CamposRendimiento';
// Saber si una cuenta ya era remunerada.
import { esRemunerada } from './intereses';
// Tipos y listas de cuentas.
import { COLORES_CUENTA, TIPOS_CUENTA, type TipoCuenta } from './tipos';

// Componente del formulario.
export default function FormularioCuenta() {
  // Colores y textos del modo actual (claro u oscuro).
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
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
  // Cuenta remunerada: interruptor y TAE (como texto).
  const [remunerada, setRemunerada] = useState(existente ? esRemunerada(existente) : false); // Interruptor.
  const [tae, setTae] = useState(existente?.tae ? importeATexto(existente.tae) : ''); // TAE.
  // Inversión: rentabilidad anual esperada (como texto).
  const [rentabilidad, setRentabilidad] = useState(
    existente?.rentabilidadEsperada != null ? importeATexto(existente.rentabilidadEsperada) : '', // Valor guardado o vacío.
  );
  // Aportación mensual para la previsión (como texto).
  const [aportacion, setAportacion] = useState(existente?.aportacionMensual ? importeATexto(existente.aportacionMensual) : '');
  // ¿Se descuenta el IRPF en la previsión?
  const [irpf, setIrpf] = useState(existente?.irpf === true);
  // Indica si el usuario ya intentó guardar (para mostrar errores solo a partir de entonces).
  const [intentado, setIntentado] = useState(false);

  // Error del nombre: obligatorio.
  const errorNombre = nombre.trim() === '' ? 'Escribe un nombre para la cuenta' : null;
  // Convertimos el saldo escrito en número (vacío cuenta como 0).
  const saldoNumero = saldo.trim() === '' ? 0 : parsearImporte(saldo);
  // Error del saldo: debe ser un número válido.
  const errorSaldo = saldoNumero === null ? 'Escribe un importe válido, por ejemplo 1250,50' : null;

  // ¿Se usa la TAE? Solo si el tipo lo admite y el interruptor está activado.
  const usaTae = admiteTae(tipo) && remunerada;
  // ¿Se usa la rentabilidad esperada? Solo en cuentas de inversión.
  const usaRentabilidad = tipo === 'inversion';
  // ¿Se usa la aportación mensual? En cuentas de inversión y remuneradas.
  const usaAportacion = usaTae || usaRentabilidad;
  // TAE como número.
  const taeNumero = usaTae ? parsearImporte(tae) : null;
  // Error de la TAE: obligatoria, mayor que 0 y como mucho 100.
  const errorTae = usaTae && (taeNumero === null || taeNumero <= 0 || taeNumero > 100) ? 'Escribe la TAE, por ejemplo 2,27' : null;
  // Rentabilidad como número (vacía = sin previsión de rentabilidad).
  const rentabilidadNumero = usaRentabilidad && rentabilidad.trim() !== '' ? parsearImporte(rentabilidad) : null;
  // Error de la rentabilidad: si se escribe, entre −100 y 100.
  const errorRentabilidad =
    usaRentabilidad && rentabilidad.trim() !== '' && (rentabilidadNumero === null || rentabilidadNumero < -100 || rentabilidadNumero > 100)
      ? 'Escribe un porcentaje, por ejemplo 5'
      : null;
  // Aportación como número (vacía = sin aportación).
  const aportacionNumero = usaAportacion && aportacion.trim() !== '' ? parsearImporte(aportacion) : null;
  // Error de la aportación: si se escribe, un importe válido y no negativo.
  const errorAportacion =
    usaAportacion && aportacion.trim() !== '' && (aportacionNumero === null || aportacionNumero < 0)
      ? 'Escribe un importe válido, por ejemplo 100'
      : null;

  // Se ejecuta al pulsar "Guardar".
  function guardar() {
    // Marcamos que se ha intentado guardar, para mostrar errores.
    setIntentado(true);
    // Si hay algún error, no guardamos.
    if (errorNombre || saldoNumero === null || errorTae || errorRentabilidad || errorAportacion) return;
    // ¿La cuenta ya daba intereses antes de este cambio?
    const yaRemunerada = existente ? esRemunerada(existente) : false;
    // Guardamos la cuenta (con su id si existía o con uno nuevo).
    guardarCuenta({
      ...existente, // Conservamos cualquier otro dato que ya tuviera.
      id: existente?.id ?? crearId(), // Id.
      nombre: nombre.trim(), // Nombre sin espacios sobrantes.
      banco: banco.trim(), // Banco sin espacios sobrantes.
      tipo, // Tipo elegido.
      saldo: saldoNumero, // Saldo como número.
      color, // Color elegido.
      tae: usaTae ? taeNumero : null, // TAE (null si no es remunerada).
      // Desde cuándo se calculan intereses: si ya era remunerada, se mantiene; si se acaba de
      // activar, empieza hoy (los intereses de hoy se suman mañana).
      interesesHasta: usaTae ? (yaRemunerada && existente?.interesesHasta ? existente.interesesHasta : sumarDias(hoyTexto(), -1)) : null,
      // Fracción de céntimo pendiente: se conserva si ya era remunerada.
      restoIntereses: usaTae && yaRemunerada ? (existente?.restoIntereses ?? 0) : 0,
      rentabilidadEsperada: usaRentabilidad ? rentabilidadNumero : null, // Rentabilidad esperada (inversión).
      aportacionMensual: usaAportacion ? aportacionNumero : null, // Aportación mensual.
      irpf: usaAportacion ? irpf : false, // IRPF (solo en remuneradas e inversión).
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
    // Volvemos a la página de Inicio (la pantalla de la cuenta ya no tiene sentido).
    router.dismissTo('/');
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
      {/* Campos de cuenta remunerada o de inversión (según el tipo). */}
      <CamposRendimiento
        tipo={tipo}
        saldo={saldoNumero ?? 0}
        remunerada={remunerada}
        onRemunerada={setRemunerada}
        tae={tae}
        onTae={setTae}
        errorTae={intentado ? errorTae : null}
        rentabilidad={rentabilidad}
        onRentabilidad={setRentabilidad}
        errorRentabilidad={intentado ? errorRentabilidad : null}
        aportacion={aportacion}
        onAportacion={setAportacion}
        errorAportacion={intentado ? errorAportacion : null}
        irpf={irpf}
        onIrpf={setIrpf}
      />
      {/* Botón de guardar. */}
      <Boton titulo="Guardar" icono="checkmark" onPress={guardar} />
      {/* Botón de eliminar, solo si estamos editando. */}
      {existente ? <Boton titulo="Eliminar cuenta" icono="trash-outline" variante="peligro" onPress={eliminar} /> : null}
      {/* Nota aclaratoria sobre la privacidad. */}
      <View style={estilos.nota}>
        {/* Icono de candado. */}
        <Icono nombre="lock-closed-outline" tamano={16} color={colores.textoSecundario} />
        {/* Texto de la nota. */}
        <Text style={[texto.secundario, estilos.flexible]}>
          Tus datos se guardan solo en este dispositivo. La app nunca te pedirá las claves de tu banco.
        </Text>
      </View>
    </Pantalla>
  );
}

// Estilos del formulario (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Fila de círculos de color.
  colores: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.m },
  // Círculo de color.
  circulo: { width: 36, height: 36, borderRadius: radio.total, alignItems: 'center', justifyContent: 'center' },
  // Fila de la nota.
  nota: { flexDirection: 'row', gap: espacio.s, alignItems: 'flex-start' },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1 },
}));
