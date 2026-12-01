// Pruebas automáticas de la migración de datos guardados.

// Secciones básicas del reparto.
import { seccionesBasicas } from '@/features/reparto/tipos';
// Funciones a probar.
import { leerApariencia, migrarDatos } from './migraciones';

// Pruebas de la migración de la versión 1 a la 2.
describe('migrarDatos', () => {
  // El reparto antiguo se convierte en secciones y se añade la apariencia.
  it('convierte los datos de la versión 1', () => {
    // Datos tal como los guardaba la versión 1.
    const migrados = migrarDatos({ cuentas: [], reparto: { gasto: 60, ahorro: 30, inversion: 10 }, moneda: 'EUR' }, 1);
    // Reparto en secciones.
    expect(migrados.reparto).toEqual(seccionesBasicas(60, 30, 10));
    // Apariencia automática.
    expect(migrados.apariencia).toBe('sistema');
    // El resto de datos se conserva.
    expect(migrados.moneda).toBe('EUR');
  });
  // Un reparto antiguo dañado se sustituye por el inicial.
  it('usa el reparto inicial si el antiguo no es válido', () => {
    // Reparto que no suma 100.
    const migrados = migrarDatos({ reparto: { gasto: 10, ahorro: 10, inversion: 10 } }, 1);
    // Reparto inicial (70/20/10).
    expect(migrados.reparto).toEqual(seccionesBasicas(70, 20, 10));
  });
  // Los datos que ya están en la versión actual no se tocan.
  it('no cambia los datos de la versión actual', () => {
    // Datos de la versión 2.
    const datos = { reparto: seccionesBasicas(50, 25, 25), apariencia: 'oscuro' };
    // Se devuelven iguales.
    expect(migrarDatos(datos, 2)).toEqual(datos);
  });
});

// Pruebas de la lectura de la apariencia.
describe('leerApariencia', () => {
  // Solo se aceptan los valores conocidos.
  it('acepta claro y oscuro y, si no, automático', () => {
    expect(leerApariencia('claro')).toBe('claro'); // Claro.
    expect(leerApariencia('oscuro')).toBe('oscuro'); // Oscuro.
    expect(leerApariencia('morado')).toBe('sistema'); // Desconocido → automático.
    expect(leerApariencia(undefined)).toBe('sistema'); // Sin valor → automático.
  });
});
