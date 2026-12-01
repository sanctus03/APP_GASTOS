// =============================================================================
// CAMPOS DE RENDIMIENTO DEL FORMULARIO DE CUENTA
// -----------------------------------------------------------------------------
// Parte del formulario de cuenta que cambia según el tipo de cuenta:
//   - Corriente, ahorro u otra: interruptor "Cuenta remunerada" y su TAE. Si
//     está activado, la app suma cada día los intereses al saldo (como Revolut).
//   - Inversión: rentabilidad anual esperada, solo para calcular la previsión.
//   - En ambos casos, una aportación mensual opcional para la previsión.
//   - Efectivo: no muestra nada (el dinero en mano no da intereses).
// =============================================================================

// Componentes básicos de React Native (Switch es el interruptor sí/no).
import { StyleSheet, Switch, Text, View } from 'react-native';

// Componentes compartidos.
import { CampoTexto } from '@/compartido/componentes/CampoTexto';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Formato de importes y símbolo de la moneda.
import { parsearImporte, simboloMoneda } from '@/compartido/formato';
// Tema visual.
import { colores, espacio, estilosTexto } from '@/compartido/tema';
// Datos de la app (moneda elegida).
import { useAlmacen } from '@/datos/almacen';
// Formato de dinero.
import { useMoneda } from '@/datos/useMoneda';
// Estimación de intereses mensuales.
import { interesesMensualesEstimados } from './intereses';
// Tipo de cuenta.
import type { TipoCuenta } from './tipos';

// Propiedades: los valores de los campos (como texto) y las funciones para cambiarlos.
interface Props {
  tipo: TipoCuenta; // Tipo de cuenta elegido en el formulario.
  saldo: number; // Saldo escrito en el formulario (para la estimación de intereses).
  remunerada: boolean; // ¿Está activado "Cuenta remunerada"?
  onRemunerada: (valor: boolean) => void; // Cambia el interruptor.
  tae: string; // TAE escrita.
  onTae: (texto: string) => void; // Cambia la TAE.
  errorTae: string | null; // Error de la TAE (si lo hay).
  rentabilidad: string; // Rentabilidad esperada escrita.
  onRentabilidad: (texto: string) => void; // Cambia la rentabilidad.
  errorRentabilidad: string | null; // Error de la rentabilidad (si lo hay).
  aportacion: string; // Aportación mensual escrita.
  onAportacion: (texto: string) => void; // Cambia la aportación.
  errorAportacion: string | null; // Error de la aportación (si lo hay).
}

// ¿Este tipo de cuenta puede ser remunerada? (todas menos inversión y efectivo).
export function admiteTae(tipo: TipoCuenta): boolean {
  // Inversión usa la rentabilidad esperada; el efectivo no da intereses.
  return tipo !== 'inversion' && tipo !== 'efectivo';
}

// Componente CamposRendimiento.
export function CamposRendimiento(props: Props) {
  // Moneda elegida (para el símbolo del campo de aportación).
  const moneda = useAlmacen((estado) => estado.moneda);
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Campo de aportación mensual, común a las dos secciones.
  const campoAportacion = (
    <CampoTexto
      etiqueta="Aportación mensual (opcional)"
      valor={props.aportacion}
      onCambiar={props.onAportacion}
      placeholder="0,00"
      teclado="decimal-pad"
      sufijo={simboloMoneda(moneda)}
      error={props.errorAportacion}
      ayuda="Dinero que añades a esta cuenta cada mes. Solo se usa para la previsión."
    />
  );

  // Cuentas de inversión: rentabilidad esperada y aportación.
  if (props.tipo === 'inversion') {
    // Dibujamos la sección de inversión.
    return (
      <Tarjeta titulo="Previsión de la inversión">
        {/* Explicación. */}
        <Text style={estilosTexto.secundario}>
          Con estos datos verás cuánto podría valer esta inversión dentro de 3, 6 y 12 meses. No cambian el saldo: el
          valor real lo actualizas tú cuando quieras.
        </Text>
        {/* Rentabilidad anual esperada. */}
        <CampoTexto
          etiqueta="Rentabilidad anual esperada"
          valor={props.rentabilidad}
          onCambiar={props.onRentabilidad}
          placeholder="5"
          teclado="decimal-pad"
          sufijo="%"
          error={props.errorRentabilidad}
          ayuda="Lo que esperas que crezca al año de media. No está garantizada: es solo para la previsión."
        />
        {/* Aportación mensual. */}
        {campoAportacion}
      </Tarjeta>
    );
  }

  // El efectivo no tiene sección de rendimiento.
  if (!admiteTae(props.tipo)) return null;

  // TAE escrita convertida en número (null si no es válida).
  const taeNumero = parsearImporte(props.tae);
  // Intereses estimados al mes con el saldo actual (solo si la TAE es válida).
  const alMes = taeNumero && taeNumero > 0 ? interesesMensualesEstimados(props.saldo, taeNumero) : 0;

  // Cuentas corriente, de ahorro u otras: cuenta remunerada.
  return (
    <Tarjeta titulo="Cuenta remunerada">
      {/* Fila con el texto y el interruptor. */}
      <View style={estilos.fila}>
        {/* Textos. */}
        <View style={estilos.flexible}>
          {/* Pregunta. */}
          <Text style={estilosTexto.normal}>Esta cuenta da intereses</Text>
          {/* Explicación. */}
          <Text style={estilosTexto.secundario}>Como la de Revolut: los intereses se suman al saldo cada día.</Text>
        </View>
        {/* Interruptor sí/no. */}
        <Switch
          value={props.remunerada} // Valor actual.
          onValueChange={props.onRemunerada} // Al cambiarlo.
          trackColor={{ true: colores.primario, false: colores.borde }} // Color del fondo (encendido/apagado).
          accessibilityLabel="Esta cuenta da intereses" // Descripción para lectores de pantalla.
        />
      </View>
      {/* Si está activado, pedimos la TAE y la aportación. */}
      {props.remunerada ? (
        <>
          {/* TAE. */}
          <CampoTexto
            etiqueta="TAE"
            valor={props.tae}
            onCambiar={props.onTae}
            placeholder="2,27"
            teclado="decimal-pad"
            sufijo="%"
            error={props.errorTae}
            ayuda="La Tasa Anual Equivalente que indica tu banco."
          />
          {/* Estimación de lo que se gana con el saldo actual. */}
          {alMes > 0 ? (
            <Text style={[estilosTexto.normal, estilos.estimacion]}>
              Con este saldo ganarás unos {dinero(alMes)} al mes ({dinero(props.saldo * ((taeNumero as number) / 100))} al año).
            </Text>
          ) : null}
          {/* Aportación mensual. */}
          {campoAportacion}
        </>
      ) : null}
    </Tarjeta>
  );
}

// Estilos del componente.
const estilos = StyleSheet.create({
  // Fila del interruptor.
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.m },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1, gap: 2 },
  // Texto de la estimación en verde.
  estimacion: { color: colores.ingreso },
});
