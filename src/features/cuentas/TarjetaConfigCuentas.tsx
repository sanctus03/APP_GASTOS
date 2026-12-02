// =============================================================================
// TARJETA "TUS CUENTAS" (AJUSTES → CONFIGURACIÓN DE CUENTAS)
// -----------------------------------------------------------------------------
// Lista todas las cuentas con su tipo, banco, final del IBAN y saldo. Al tocar
// una se abre su pantalla (desde ahí se puede editar o borrar). El botón de
// abajo crea una cuenta nueva.
// =============================================================================

// Navegación.
import { router } from 'expo-router';
// Componentes básicos de React Native.
import { Text } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { FilaLista } from '@/compartido/componentes/Listas';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Tema visual.
import { useTema } from '@/compartido/tema';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Formato de dinero.
import { useMoneda } from '@/datos/useMoneda';
// Final del IBAN.
import { finalIban } from './iban';
// Información de cada tipo de cuenta.
import { infoTipoCuenta, type Cuenta } from './tipos';

// Subtítulo de una cuenta: "Ahorro · BBVA · ····1234".
function subtitulo(cuenta: Cuenta): string {
  // Partes que existan.
  const partes = [infoTipoCuenta(cuenta.tipo).etiqueta, cuenta.banco.trim(), cuenta.iban ? `····${finalIban(cuenta.iban)}` : ''];
  // Unidas con un punto.
  return partes.filter((p) => p !== '').join(' · ');
}

// Componente TarjetaConfigCuentas.
export function TarjetaConfigCuentas() {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Cuentas del usuario.
  const cuentas = useAlmacen((estado) => estado.cuentas);
  // Dibujamos la tarjeta.
  return (
    <Tarjeta titulo={`Tus cuentas · ${cuentas.length}`} icono="wallet-outline">
      {/* Explicación o lista. */}
      {cuentas.length === 0 ? (
        <Text style={texto.secundario}>Aún no tienes cuentas. Añade la primera para llevar el saldo de cada una.</Text>
      ) : (
        cuentas.map((c) => (
          <FilaLista
            key={c.id} // Clave única.
            icono={infoTipoCuenta(c.tipo).icono} // Icono del tipo.
            colorIcono={c.color} // Color de la cuenta.
            titulo={c.nombre} // Nombre.
            subtitulo={subtitulo(c)} // Tipo, banco e IBAN.
            valor={dinero(c.saldo)} // Saldo.
            colorValor={c.saldo < 0 ? colores.gasto : undefined} // Rojo si está en negativo.
            onPress={() => router.push({ pathname: '/cuenta/[id]', params: { id: c.id } })} // Abrir la cuenta.
          />
        ))
      )}
      {/* Crear otra cuenta. */}
      <Boton
        titulo="Añadir cuenta"
        icono="add"
        variante="secundario"
        onPress={() => router.push({ pathname: '/editar-cuenta/[id]', params: { id: 'nueva' } })}
      />
    </Tarjeta>
  );
}
