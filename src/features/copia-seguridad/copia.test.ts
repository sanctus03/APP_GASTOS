// Pruebas automáticas de la copia de seguridad.

// Datos iniciales de la app (todo vacío).
import { DATOS_INICIALES, type DatosGuardados } from '@/datos/almacen';
// Funciones a probar.
import { crearTextoCopia, leerCopia, nombreArchivoCopia } from './copia';

// Datos de prueba: una cuenta, un movimiento y un sueldo, en dólares y con un reparto propio.
const DATOS: DatosGuardados = {
  ...DATOS_INICIALES, // Partimos de los datos iniciales.
  cuentas: [{ id: 'c1', nombre: 'Nómina', banco: 'Banco', tipo: 'corriente', saldo: 1500.5, color: '#000000' }], // Una cuenta.
  movimientos: [
    { id: 'm1', tipo: 'gasto', importe: 20, fecha: '2026-12-01', categoriaId: 'ocio', cuentaId: 'c1', nota: '', recurrenteId: null },
  ], // Un movimiento.
  recurrentes: [{ id: 'r1', tipo: 'ingreso', nombre: 'Sueldo', importe: 2000, categoriaId: 'nomina', cuentaId: 'c1', diaDelMes: 28 }], // Un sueldo.
  reparto: { gasto: 60, ahorro: 30, inversion: 10 }, // Reparto propio.
  moneda: 'USD', // Dólares.
};

// Pruebas de ida y vuelta.
describe('crearTextoCopia y leerCopia', () => {
  // Lo que se guarda es exactamente lo que se recupera.
  it('recupera exactamente los mismos datos', () => {
    // Creamos la copia.
    const texto = crearTextoCopia(DATOS, new Date('2026-12-01T10:00:00Z'));
    // La leemos.
    const leida = leerCopia(texto);
    // Los datos coinciden.
    expect(leida.datos).toEqual(DATOS);
    // La fecha se conserva.
    expect(leida.fecha).toBe('2026-12-01T10:00:00.000Z');
  });
});

// Pruebas de archivos no válidos.
describe('leerCopia con archivos incorrectos', () => {
  // Un texto cualquiera no es una copia.
  it('rechaza un archivo que no es JSON', () => {
    expect(() => leerCopia('hola')).toThrow('no es una copia');
  });
  // Un JSON de otra app tampoco.
  it('rechaza un JSON de otra app', () => {
    expect(() => leerCopia(JSON.stringify({ app: 'otra', datos: {} }))).toThrow('no es una copia');
  });
  // Una copia sin la lista de movimientos está dañada.
  it('rechaza una copia incompleta', () => {
    // Quitamos los movimientos.
    const copia = JSON.parse(crearTextoCopia(DATOS, new Date()));
    // Borramos la lista.
    delete copia.datos.movimientos;
    // Debe fallar.
    expect(() => leerCopia(JSON.stringify(copia))).toThrow('dañada');
  });
  // Un saldo que no es un número también.
  it('rechaza saldos que no son números', () => {
    // Estropeamos el saldo.
    const copia = JSON.parse(crearTextoCopia(DATOS, new Date()));
    // Lo cambiamos por un texto.
    copia.datos.cuentas[0].saldo = 'mucho';
    // Debe fallar.
    expect(() => leerCopia(JSON.stringify(copia))).toThrow('dañada');
  });
  // Una copia de una versión futura no se lee.
  it('rechaza copias de versiones más nuevas', () => {
    // Subimos la versión.
    const copia = JSON.parse(crearTextoCopia(DATOS, new Date()));
    // Versión 99.
    copia.version = 99;
    // Debe fallar.
    expect(() => leerCopia(JSON.stringify(copia))).toThrow('versión más nueva');
  });
});

// Pruebas de valores por defecto.
describe('leerCopia corrige ajustes no válidos', () => {
  // Reparto y moneda desconocidos se sustituyen por los de por defecto.
  it('usa el reparto y la moneda por defecto si no son válidos', () => {
    // Copia con datos raros.
    const copia = JSON.parse(crearTextoCopia(DATOS, new Date()));
    // Reparto que no suma 100.
    copia.datos.reparto = { gasto: 90, ahorro: 90, inversion: 90 };
    // Moneda inventada.
    copia.datos.moneda = 'XYZ';
    // Leemos la copia.
    const leida = leerCopia(JSON.stringify(copia));
    // Reparto por defecto.
    expect(leida.datos.reparto).toEqual(DATOS_INICIALES.reparto);
    // Euros.
    expect(leida.datos.moneda).toBe('EUR');
  });
});

// Pruebas del nombre del archivo.
describe('nombreArchivoCopia', () => {
  // Incluye la fecha con dos cifras.
  it('incluye la fecha en el nombre', () => {
    expect(nombreArchivoCopia(new Date(2026, 0, 5, 12))).toBe('cuentas-claras-copia-2026-01-05.json');
  });
});
