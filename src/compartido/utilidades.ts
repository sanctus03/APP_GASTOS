// =============================================================================
// UTILIDADES GENERALES
// -----------------------------------------------------------------------------
// Pequeñas funciones de ayuda que usan varias partes de la app.
// =============================================================================

// Importamos Alert (ventanas de aviso en el móvil) y Platform (para saber si es web).
import { Alert, Platform } from 'react-native';

// Crea un identificador único para cada cuenta, movimiento, etc.
export function crearId(): string {
  // Combinamos la hora actual y un número al azar, ambos en base 36 (letras y números).
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Limita un número entre un mínimo y un máximo: (150, 0, 100) → 100.
export function limitar(valor: number, minimo: number, maximo: number): number {
  // Math.max sube el valor hasta el mínimo y Math.min lo baja hasta el máximo.
  return Math.min(Math.max(valor, minimo), maximo);
}

// Pregunta al usuario si quiere continuar (por ejemplo, antes de borrar algo).
// Devuelve una promesa que se resuelve con true si acepta y false si cancela.
export function confirmar(titulo: string, mensaje: string, textoAceptar = 'Eliminar'): Promise<boolean> {
  // En la versión web usamos la ventana de confirmación del navegador.
  if (Platform.OS === 'web') {
    // globalThis.confirm muestra la ventana nativa del navegador con Aceptar/Cancelar.
    return Promise.resolve(globalThis.confirm(`${titulo}\n\n${mensaje}`));
  }
  // En iOS y Android mostramos una alerta del sistema con dos botones.
  return new Promise((resolver) => {
    // Alert.alert recibe título, mensaje, botones y opciones.
    Alert.alert(
      titulo, // Título de la ventana.
      mensaje, // Texto explicativo.
      [
        // Botón para cancelar: resuelve la promesa con false.
        { text: 'Cancelar', style: 'cancel', onPress: () => resolver(false) },
        // Botón para aceptar (en rojo): resuelve la promesa con true.
        { text: textoAceptar, style: 'destructive', onPress: () => resolver(true) },
      ],
      // Si el usuario cierra la ventana tocando fuera (Android), lo tomamos como cancelar.
      { cancelable: true, onDismiss: () => resolver(false) },
    );
  });
}
