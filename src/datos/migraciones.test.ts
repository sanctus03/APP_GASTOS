// Pruebas automáticas de la migración de datos guardados.

// Secciones básicas del reparto.
import { seccionesBasicas } from '@/features/reparto/tipos';
// Funciones a probar.
import { leerApariencia, migrarDatos, VERSION_DATOS } from './migraciones';

// Pruebas de la migración de los datos guardados.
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
  // De la versión 2 a la 3 se añade la lista vacía de categorías propias.
  it('añade las categorías propias a los datos de la versión 2', () => {
    // Datos de la versión 2.
    const datos = { reparto: seccionesBasicas(50, 25, 25), apariencia: 'oscuro' };
    // Se conserva todo y se añade la lista vacía (y el idioma, que llega en la versión 4).
    expect(migrarDatos(datos, 2)).toEqual({ ...datos, categoriasPropias: [], idioma: 'es' });
  });
  // De la versión 3 a la 4 se añade el idioma (se conserva si ya era válido).
  it('añade el idioma a los datos de la versión 3', () => {
    // Datos de la versión 3 sin idioma.
    expect(migrarDatos({ categoriasPropias: [] }, 3)).toEqual({ categoriasPropias: [], idioma: 'es' });
    // Con un idioma válido se respeta.
    expect(migrarDatos({ idioma: 'en' }, 3)).toEqual({ idioma: 'en' });
  });
  // Los datos que ya están en la versión actual no se tocan.
  it('no cambia los datos de la versión actual', () => {
    // Datos de la versión actual.
    const datos = { reparto: seccionesBasicas(50, 25, 25), apariencia: 'oscuro', categoriasPropias: [], idioma: 'en' };
    // Se devuelven iguales.
    expect(migrarDatos(datos, VERSION_DATOS)).toEqual(datos);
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
