// =============================================================================
// BARRA DE PESTAÑAS INFERIOR
// -----------------------------------------------------------------------------
// Define las 5 pestañas de la app, su orden, su icono y su título:
//   Inicio · Resumen · Movimientos · Plan · Configuración
// Las cuentas se ven y se editan desde Inicio, la página principal. En
// Configuración están el reparto (plantillas y porcentajes), el modo claro u
// oscuro, la moneda, la copia de seguridad y los datos.
// =============================================================================

// Tabs es el navegador de pestañas inferiores (versión JavaScript, igual en iOS, Android y web).
import { Tabs } from 'expo-router/js-tabs';

// Componente de icono y su tipo.
import { Icono, type NombreIcono } from '@/compartido/componentes/Icono';
// Tema (modo claro u oscuro).
import { useTema } from '@/compartido/tema';

// Crea la función que dibuja el icono de una pestaña: relleno si está activa y de contorno si no.
function iconoPestana(activo: NombreIcono, inactivo: NombreIcono) {
  // Devolvemos un componente con nombre que recibe el color, el tamaño y si la pestaña está activa.
  return function IconoPestana({ color, size, focused }: { color: unknown; size: number; focused: boolean }) {
    // String(color) convierte el color al formato de texto que espera nuestro componente Icono.
    return <Icono nombre={focused ? activo : inactivo} color={String(color)} tamano={size} />;
  };
}

// Componente de la barra de pestañas.
export default function LayoutPestanas() {
  // Colores del modo actual.
  const { colores } = useTema();
  // Dibujamos las pestañas.
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colores.primario, // Color de la pestaña activa.
        tabBarInactiveTintColor: colores.textoSecundario, // Color de las inactivas.
        tabBarStyle: { backgroundColor: colores.tarjeta, borderTopColor: colores.borde }, // Fondo y borde de la barra.
        // Nombre de las pestañas: pequeño para que quepan las cinco, con alto de línea fijo y sin encogerse
        // (antes se aplastaba a 10 px y se cortaban las letras con "rabito", como la "j" de "Ajustes").
        tabBarLabelStyle: { fontSize: 10.5, fontWeight: '600', lineHeight: 13, flexShrink: 0 },
        tabBarItemStyle: { paddingHorizontal: 1 }, // Casi sin margen lateral para que "Movimientos" quepa en móviles estrechos.
        headerStyle: { backgroundColor: colores.fondo }, // Cabecera del mismo color que el fondo.
        headerShadowVisible: false, // Sin línea de sombra bajo la cabecera.
        headerTitleStyle: { color: colores.texto, fontWeight: '800', fontSize: 20 }, // Título en negrita.
        sceneStyle: { backgroundColor: colores.fondo }, // Fondo de cada pestaña.
      }}
    >
      {/* Pestaña Inicio (página principal): dinero total y cuentas. */}
      <Tabs.Screen name="index" options={{ title: 'Cuentas Claras', tabBarLabel: 'Inicio', tabBarIcon: iconoPestana('home', 'home-outline') }} />
      {/* Pestaña Resumen (del mes o del año). */}
      <Tabs.Screen
        name="resumen"
        options={{ title: 'Resumen', tabBarLabel: 'Resumen', tabBarIcon: iconoPestana('pie-chart', 'pie-chart-outline') }}
      />
      {/* Pestaña Movimientos. */}
      <Tabs.Screen name="movimientos" options={{ title: 'Movimientos', tabBarIcon: iconoPestana('swap-vertical', 'swap-vertical-outline') }} />
      {/* Pestaña Plan: título largo en la cabecera y corto en la barra. */}
      <Tabs.Screen
        name="plan"
        options={{ title: 'Ingresos y gastos fijos', tabBarLabel: 'Plan', tabBarIcon: iconoPestana('calendar', 'calendar-outline') }}
      />
      {/* Pestaña Configuración: reparto, apariencia y ajustes. */}
      <Tabs.Screen
        name="configuracion"
        options={{ title: 'Configuración', tabBarLabel: 'Ajustes', tabBarIcon: iconoPestana('settings', 'settings-outline') }}
      />
    </Tabs>
  );
}
