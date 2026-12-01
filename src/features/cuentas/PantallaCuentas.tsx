// =============================================================================
// PANTALLA "CUENTAS"
// -----------------------------------------------------------------------------
// Muestra el patrimonio total, cómo se reparte entre tipos de cuenta y la lista
// de cuentas. Tocar una cuenta abre su formulario para editarla; el botón "+"
// añade una nueva.
// =============================================================================

// router permite navegar entre pantallas.
import { router } from 'expo-router';
// Componentes básicos de React Native.
import { StyleSheet, Text, View } from 'react-native';

// Componentes compartidos.
import { BarraSegmentada } from '@/compartido/componentes/Barras';
import { Boton } from '@/compartido/componentes/Boton';
import { BotonFlotante, EstadoVacio, FilaLista } from '@/compartido/componentes/Listas';
import { Pantalla } from '@/compartido/componentes/Pantalla';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Tema visual.
import { colores, espacio, estilosTexto } from '@/compartido/tema';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Formato de dinero con la moneda elegida.
import { useMoneda } from '@/datos/useMoneda';
// Cálculos de cuentas.
import { saldoPorTipo, saldoTotal } from './calculos';
// Información de los tipos de cuenta.
import { infoTipoCuenta } from './tipos';

// Abre el formulario de cuenta: con 'nueva' crea una cuenta, con un id la edita.
function abrirCuenta(id: string) {
  // Navegamos a la ruta /cuenta/[id] pasando el id.
  router.push({ pathname: '/cuenta/[id]', params: { id } });
}

// Componente de la pantalla.
export default function PantallaCuentas() {
  // Leemos la lista de cuentas del almacén.
  const cuentas = useAlmacen((estado) => estado.cuentas);
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Patrimonio total (suma de todos los saldos).
  const total = saldoTotal(cuentas);
  // Saldo agrupado por tipo de cuenta.
  const porTipo = saldoPorTipo(cuentas);

  // Dibujamos la pantalla.
  return (
    // Pantalla con el botón flotante "+" para añadir cuentas.
    <Pantalla flotante={<BotonFlotante etiqueta="Añadir cuenta" onPress={() => abrirCuenta('nueva')} />}>
      {/* Tarjeta del patrimonio total. */}
      <Tarjeta>
        {/* Etiqueta. */}
        <Text style={estilosTexto.secundario}>Dinero total en tus cuentas</Text>
        {/* Cifra grande; en rojo si el total es negativo. */}
        <Text style={[estilosTexto.cifra, total < 0 && { color: colores.gasto }]}>{dinero(total)}</Text>
        {/* Si hay saldo positivo en algún tipo, dibujamos la barra de reparto por tipos. */}
        {porTipo.some((grupo) => grupo.total > 0) && (
          // Barra con un trozo de color por cada tipo de cuenta.
          <BarraSegmentada
            segmentos={porTipo.map((grupo) => ({ valor: Math.max(0, grupo.total), color: infoTipoCuenta(grupo.tipo).color }))}
          />
        )}
        {/* Leyenda: un punto de color, el tipo y su saldo. */}
        {porTipo.map((grupo) => (
          // Fila de la leyenda.
          <View key={grupo.tipo} style={estilos.leyenda}>
            {/* Punto con el color del tipo. */}
            <View style={[estilos.punto, { backgroundColor: infoTipoCuenta(grupo.tipo).color }]} />
            {/* Nombre del tipo. */}
            <Text style={[estilosTexto.normal, estilos.flexible]}>{infoTipoCuenta(grupo.tipo).etiqueta}</Text>
            {/* Saldo del tipo. */}
            <Text style={estilosTexto.normal}>{dinero(grupo.total)}</Text>
          </View>
        ))}
      </Tarjeta>

      {/* Si no hay cuentas, mostramos un mensaje de bienvenida; si las hay, la lista. */}
      {cuentas.length === 0 ? (
        // Tarjeta con el mensaje de "aún no hay cuentas".
        <Tarjeta>
          {/* Mensaje vacío con botón. */}
          <EstadoVacio
            icono="card-outline"
            titulo="Aún no tienes cuentas"
            mensaje="Añade tus cuentas bancarias, de ahorro, de inversión o tu efectivo para ver todo tu dinero en un solo sitio."
          >
            {/* Botón para crear la primera cuenta. */}
            <Boton titulo="Añadir mi primera cuenta" icono="add" onPress={() => abrirCuenta('nueva')} />
          </EstadoVacio>
        </Tarjeta>
      ) : (
        // Tarjeta con la lista de cuentas.
        <Tarjeta titulo="Tus cuentas">
          {/* Una fila por cuenta. */}
          {cuentas.map((cuenta) => (
            // Fila de la cuenta.
            <FilaLista
              key={cuenta.id} // Clave única.
              icono={infoTipoCuenta(cuenta.tipo).icono} // Icono según el tipo.
              colorIcono={cuenta.color} // Color elegido por el usuario.
              titulo={cuenta.nombre} // Nombre de la cuenta.
              // Subtítulo: tipo y banco (si lo hay), separados por un punto.
              subtitulo={[infoTipoCuenta(cuenta.tipo).etiqueta, cuenta.banco].filter(Boolean).join(' · ')}
              valor={dinero(cuenta.saldo)} // Saldo.
              colorValor={cuenta.saldo < 0 ? colores.gasto : undefined} // Rojo si es negativo.
              onPress={() => abrirCuenta(cuenta.id)} // Al tocar, editamos.
            />
          ))}
        </Tarjeta>
      )}

      {/* Explicación de cómo se actualizan los saldos. */}
      <Text style={estilosTexto.secundario}>
        La app no se conecta a tu banco: el saldo lo indicas tú. Cada vez que apuntas un gasto o un ingreso en una
        cuenta, su saldo se actualiza solo. Puedes corregirlo cuando quieras tocando la cuenta.
      </Text>
    </Pantalla>
  );
}

// Estilos de la pantalla.
const estilos = StyleSheet.create({
  // Fila de la leyenda.
  leyenda: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  // Punto de color redondo.
  punto: { width: 10, height: 10, borderRadius: 5 },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1 },
});
