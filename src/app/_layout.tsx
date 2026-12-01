// =============================================================================
// NAVEGACIÓN PRINCIPAL (RAÍZ DE LA APP)
// -----------------------------------------------------------------------------
// Este es el primer componente que se dibuja. Hace cuatro cosas:
//   1. Mantiene la pantalla de carga (splash) hasta que se leen los datos.
//   2. Suma los intereses diarios de las cuentas remuneradas al abrir la app
//      (y cada vez que vuelve a primer plano).
//   3. Define una "pila" (Stack) de pantallas: las pestañas son la base y los
//      formularios se abren encima como ventanas (modales).
//   4. Aplica los colores comunes de las cabeceras.
// =============================================================================

// Stack es el navegador de pantallas apiladas de Expo Router.
import { Stack } from 'expo-router';
// SplashScreen controla la pantalla de carga inicial.
import * as SplashScreen from 'expo-splash-screen';
// StatusBar controla la barra de estado del móvil (hora, batería...).
import { StatusBar } from 'expo-status-bar';
// useEffect ejecuta código cuando cambian ciertos valores.
import { useEffect } from 'react';
// AppState avisa cuando la app pasa a primer plano o a segundo plano.
import { AppState } from 'react-native';

// Fecha de hoy.
import { hoyTexto } from '@/compartido/fechas';
// Colores del tema.
import { colores } from '@/compartido/tema';
// Almacén de datos y hook que avisa cuando los datos guardados ya se han cargado.
import { useAlmacen, useDatosCargados } from '@/datos/almacen';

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

  // Cuando los datos estén listos, sumamos los intereses pendientes de las cuentas remuneradas.
  useEffect(() => {
    // Hasta que no se carguen los datos no podemos calcular nada.
    if (!cargados) return;
    // Calculamos los intereses hasta ayer.
    useAlmacen.getState().aplicarIntereses(hoyTexto());
    // Si la app se queda abierta en segundo plano y vuelve otro día, también los calculamos.
    const suscripcion = AppState.addEventListener('change', (estado) => {
      // Solo cuando la app vuelve a primer plano.
      if (estado === 'active') useAlmacen.getState().aplicarIntereses(hoyTexto());
    });
    // Al cerrar, dejamos de escuchar.
    return () => suscripcion.remove();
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
        {/* Pantalla de una cuenta (saldo, previsión y movimientos), como pantalla normal. */}
        <Stack.Screen name="cuenta/[id]" options={{ title: 'Cuenta' }} />
        {/* Formulario de cuenta, como ventana modal. */}
        <Stack.Screen name="editar-cuenta/[id]" options={{ presentation: 'modal', title: 'Cuenta' }} />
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
