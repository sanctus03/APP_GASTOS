// =============================================================================
// BARRA DE PESTAÑAS INFERIOR
// -----------------------------------------------------------------------------
// Define las 5 pestañas de la app, su orden, su icono y su título:
//   Inicio · Resumen · Movimientos · Plan · Reparto
// Las cuentas se ven y se editan desde Inicio, la página principal.
// =============================================================================

// Navegación: router para abrir Ajustes.
import { router } from 'expo-router';
// Tabs es el navegador de pestañas inferiores (versión JavaScript, igual en iOS, Android y web).
import { Tabs } from 'expo-router/js-tabs';
// Pressable detecta toques.
import { Pressable } from 'react-native';

// Componente de icono y su tipo.
import { Icono, type NombreIcono } from '@/compartido/componentes/Icono';
// Colores del tema.
import { colores, espacio } from '@/compartido/tema';

// Crea la función que dibuja el icono de una pestaña (cambia de color si está activa).
function iconoPestana(nombre: NombreIcono) {
  // Devolvemos un componente con nombre que recibe el color y el tamaño que decide la barra.
  return function IconoPestana({ color, size }: { color: unknown; size: number }) {
    // String(color) convierte el color al formato de texto que espera nuestro componente Icono.
    return <Icono nombre={nombre} color={String(color)} tamano={size} />;
  };
}

// Botón con un engranaje que abre la pantalla de Ajustes (va en la cabecera).
function BotonAjustes() {
  // Devolvemos el botón.
  return (
    // Zona pulsable.
    <Pressable
      onPress={() => router.push('/ajustes')} // Abre Ajustes.
      accessibilityLabel="Ajustes" // Descripción para lectores de pantalla.
      hitSlop={10} // Zona táctil ampliada.
      style={{ paddingHorizontal: espacio.l }} // Separación del borde.
    >
      {/* Icono de engranaje. */}
      <Icono nombre="settings-outline" color={colores.primario} tamano={22} />
    </Pressable>
  );
}

// Componente de la barra de pestañas.
export default function LayoutPestanas() {
  // Dibujamos las pestañas.
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colores.primario, // Color de la pestaña activa.
        tabBarInactiveTintColor: colores.textoSecundario, // Color de las inactivas.
        tabBarStyle: { backgroundColor: colores.tarjeta, borderTopColor: colores.borde }, // Fondo y borde de la barra.
        headerStyle: { backgroundColor: colores.tarjeta }, // Fondo de la cabecera.
        headerTitleStyle: { color: colores.texto }, // Color del título.
        sceneStyle: { backgroundColor: colores.fondo }, // Fondo de cada pestaña.
      }}
    >
      {/* Pestaña Inicio (página principal): dinero total y cuentas. Engranaje para abrir Ajustes. */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Cuentas Claras', // Título de la cabecera.
          tabBarLabel: 'Inicio', // Nombre corto en la barra de pestañas.
          tabBarIcon: iconoPestana('home'), // Icono de casa.
          headerRight: BotonAjustes, // Botón de ajustes en la cabecera.
        }}
      />
      {/* Pestaña Resumen del mes, también con el engranaje de Ajustes. */}
      <Tabs.Screen
        name="resumen"
        options={{ title: 'Resumen del mes', tabBarLabel: 'Resumen', tabBarIcon: iconoPestana('pie-chart'), headerRight: BotonAjustes }}
      />
      {/* Pestaña Movimientos. */}
      <Tabs.Screen name="movimientos" options={{ title: 'Movimientos', tabBarIcon: iconoPestana('swap-vertical') }} />
      {/* Pestaña Plan: título largo en la cabecera y corto en la barra. */}
      <Tabs.Screen
        name="plan"
        options={{ title: 'Ingresos y gastos fijos', tabBarLabel: 'Plan', tabBarIcon: iconoPestana('calendar') }}
      />
      {/* Pestaña Reparto. */}
      <Tabs.Screen
        name="reparto"
        options={{ title: 'Reparto de ingresos', tabBarLabel: 'Reparto', tabBarIcon: iconoPestana('options') }}
      />
    </Tabs>
  );
}
