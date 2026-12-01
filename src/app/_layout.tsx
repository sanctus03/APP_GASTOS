// =============================================================================
// NAVEGACIÓN PRINCIPAL (RAÍZ DE LA APP)
// -----------------------------------------------------------------------------
// Este es el primer componente que se dibuja. Hace tres cosas:
//   1. Mantiene la pantalla de carga (splash) hasta que se leen los datos.
//   2. Define una "pila" (Stack) de pantallas: las pestañas son la base y los
//      formularios se abren encima como ventanas (modales).
//   3. Aplica los colores comunes de las cabeceras.
// =============================================================================

// Stack es el navegador de pantallas apiladas de Expo Router.
import { Stack } from 'expo-router';
// SplashScreen controla la pantalla de carga inicial.
import * as SplashScreen from 'expo-splash-screen';
// StatusBar controla la barra de estado del móvil (hora, batería...).
import { StatusBar } from 'expo-status-bar';
// useEffect ejecuta código cuando cambian ciertos valores.
import { useEffect } from 'react';

// Colores del tema.
import { colores } from '@/compartido/tema';
// Hook que avisa cuando los datos guardados ya se han cargado.
import { useDatosCargados } from '@/datos/almacen';

// Pedimos que la pantalla de carga no se oculte sola: la ocultaremos nosotros.
SplashScreen.preventAutoHideAsync();

// Componente raíz de la navegación.
export default function LayoutRaiz() {
  // ¿Se han cargado ya los datos del dispositivo?
  const cargados = useDatosCargados();

  // Cuando los datos estén listos, ocultamos la pantalla de carga.
  useEffect(() => {
    // Solo si ya están cargados.
    if (cargados) SplashScreen.hideAsync();
  }, [cargados]);

  // Mientras se cargan, no dibujamos nada (se sigue viendo la pantalla de carga).
  if (!cargados) return null;

  // Dibujamos la navegación.
  return (
    <>
      {/* Barra de estado con iconos oscuros (el fondo de la app es claro). */}
      <StatusBar style="dark" />
      {/* Pila de pantallas con estilos comunes para las cabeceras. */}
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colores.tarjeta }, // Fondo blanco de la cabecera.
          headerTintColor: colores.primario, // Color del botón "atrás".
          headerTitleStyle: { color: colores.texto }, // Color del título.
          contentStyle: { backgroundColor: colores.fondo }, // Fondo de las pantallas.
        }}
      >
        {/* Las pestañas: sin cabecera propia (cada pestaña tiene la suya). */}
        <Stack.Screen name="(pestanas)" options={{ headerShown: false }} />
        {/* Formulario de cuenta, como ventana modal. */}
        <Stack.Screen name="cuenta/[id]" options={{ presentation: 'modal', title: 'Cuenta' }} />
        {/* Formulario de movimiento, como ventana modal. */}
        <Stack.Screen name="movimiento/[id]" options={{ presentation: 'modal', title: 'Movimiento' }} />
        {/* Formulario de ingreso mensual o gasto fijo, como ventana modal. */}
        <Stack.Screen name="recurrente/[id]" options={{ presentation: 'modal', title: 'Plan mensual' }} />
        {/* Ajustes, como ventana modal. */}
        <Stack.Screen name="ajustes" options={{ presentation: 'modal', title: 'Ajustes' }} />
      </Stack>
    </>
  );
}
