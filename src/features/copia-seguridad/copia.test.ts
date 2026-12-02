// Pruebas automáticas de la copia de seguridad.

// Datos iniciales de la app (todo vacío).
import { DATOS_INICIALES, type DatosGuardados } from '@/datos/almacen';
// Secciones básicas del reparto.
import { seccionesBasicas } from '@/features/reparto/tipos';
// Funciones a probar.
import { copiaCifrada, crearTextoCopia, crearTextoCopiaCifrada, ErrorContrasenaCopia, leerCopia, leerCopiaSinCifrar, nombreArchivoCopia } from './copia';

// Datos de prueba: una cuenta, un movimiento y un sueldo, en dólares y con un reparto propio.
const DATOS: DatosGuardados = {
  ...DATOS_INICIALES, // Partimos de los datos iniciales.
  cuentas: [{ id: 'c1', nombre: 'Nómina', banco: 'Banco', tipo: 'corriente', saldo: 1500.5, color: '#000000' }], // Una cuenta.
  movimientos: [
    { id: 'm1', tipo: 'gasto', importe: 20, fecha: '2026-12-01', categoriaId: 'ocio', cuentaId: 'c1', nota: '', recurrenteId: null },
  ], // Un movimiento.
  recurrentes: [{ id: 'r1', tipo: 'ingreso', nombre: 'Sueldo', importe: 2000, categoriaId: 'nomina', cuentaId: 'c1', diaDelMes: 28 }], // Un sueldo.
  // Reparto propio con una sección personalizada "Viajes".
  reparto: [
    ...seccionesBasicas(55, 30, 10), // Secciones básicas.
    { id: 'viajes', nombre: 'Viajes', grupo: 'ahorro', porcentaje: 5, color: '#0891B2', personalizada: true }, // Sección propia.
  ],
  moneda: 'USD', // Dólares.
  apariencia: 'oscuro', // Modo oscuro.
};

// Pruebas de ida y vuelta.
describe('crearTextoCopia y leerCopia', () => {
  // Lo que se guarda es exactamente lo que se recupera.
  it('recupera exactamente los mismos datos', () => {
    // Creamos la copia.
    const texto = crearTextoCopia(DATOS, new Date('2026-12-01T10:00:00Z'));
    // La leemos.
    const leida = leerCopiaSinCifrar(texto);
    // Los datos coinciden.
    expect(leida.datos).toEqual(DATOS);
    // La fecha se conserva.
    expect(leida.fecha).toBe('2026-12-01T10:00:00.000Z');
  });
});

// Copias cifradas con contraseña.
describe('copias cifradas', () => {
  // PBKDF2 con muchas vueltas tarda un poco.
  jest.setTimeout(30_000);
  // Ida y vuelta con la contraseña correcta; con otra o sin ella, error.
  it('solo se recuperan con la contraseña correcta y no dejan ver los datos', async () => {
    // Datos con un IBAN.
    const conIban: DatosGuardados = { ...DATOS, cuentas: [{ ...DATOS.cuentas[0], iban: 'ES9121000418450200051332' }] };
    // Creamos la copia cifrada.
    const texto = await crearTextoCopiaCifrada(conIban, new Date('2026-12-02T10:00:00Z'), 'mi contraseña segura');
    // Se reconoce como cifrada.
    expect(copiaCifrada(texto)).toBe(true);
    // No contiene ni el IBAN, ni el nombre de la cuenta, ni el saldo.
    expect(texto).not.toContain('ES9121');
    // Ni el nombre.
    expect(texto).not.toContain('Nómina');
    // Ni el saldo.
    expect(texto).not.toContain('1500.5');
    // Sin contraseña: error que pide la contraseña.
    await expect(leerCopia(texto)).rejects.toBeInstanceOf(ErrorContrasenaCopia);
    // Con otra contraseña: error de contraseña incorrecta.
    await expect(leerCopia(texto, 'otra contraseña')).rejects.toThrow('no es correcta');
    // Con la buena, los mismos datos.
    await expect(leerCopia(texto, 'mi contraseña segura')).resolves.toEqual({ datos: conIban, fecha: '2026-12-02T10:00:00.000Z' });
  });
  // Las copias antiguas sin cifrar se siguen leyendo con leerCopia.
  it('lee copias antiguas sin cifrar', async () => {
    // Copia sin cifrar.
    const texto = crearTextoCopia(DATOS, new Date('2026-12-01T10:00:00Z'));
    // No es cifrada.
    expect(copiaCifrada(texto)).toBe(false);
    // Se lee sin contraseña.
    await expect(leerCopia(texto)).resolves.toEqual({ datos: DATOS, fecha: '2026-12-01T10:00:00.000Z' });
  });
  // Un archivo trucado con muy pocas vueltas de PBKDF2 se rechaza.
  it('rechaza copias cifradas con parámetros trucados', async () => {
    // Copia cifrada normal.
    const copia = JSON.parse(await crearTextoCopiaCifrada(DATOS, new Date(), 'mi contraseña segura'));
    // Bajamos las vueltas a 1.
    copia.cifrado.iteraciones = 1;
    // Se rechaza como dañada.
    await expect(leerCopia(JSON.stringify(copia), 'mi contraseña segura')).rejects.toThrow('dañada');
  });
});

// Pruebas de archivos no válidos.
describe('leerCopia con archivos incorrectos', () => {
  // Un texto cualquiera no es una copia.
  it('rechaza un archivo que no es JSON', () => {
    expect(() => leerCopiaSinCifrar('hola')).toThrow('no es una copia');
  });
  // Un JSON de otra app tampoco.
  it('rechaza un JSON de otra app', () => {
    expect(() => leerCopiaSinCifrar(JSON.stringify({ app: 'otra', datos: {} }))).toThrow('no es una copia');
  });
  // Una copia sin la lista de movimientos está dañada.
  it('rechaza una copia incompleta', () => {
    // Quitamos los movimientos.
    const copia = JSON.parse(crearTextoCopia(DATOS, new Date()));
    // Borramos la lista.
    delete copia.datos.movimientos;
    // Debe fallar.
    expect(() => leerCopiaSinCifrar(JSON.stringify(copia))).toThrow('dañada');
  });
  // Un saldo que no es un número también.
  it('rechaza saldos que no son números', () => {
    // Estropeamos el saldo.
    const copia = JSON.parse(crearTextoCopia(DATOS, new Date()));
    // Lo cambiamos por un texto.
    copia.datos.cuentas[0].saldo = 'mucho';
    // Debe fallar.
    expect(() => leerCopiaSinCifrar(JSON.stringify(copia))).toThrow('dañada');
  });
  // Un color que no es '#RRGGBB' se sustituye (evita meter estilos raros con una copia trucada).
  it('sustituye colores con formato extraño', () => {
    // Copia normal.
    const copia = JSON.parse(crearTextoCopia(DATOS, new Date()));
    // Color trucado.
    copia.datos.cuentas[0].color = 'red; background: url(https://ejemplo.com)';
    // Se lee con el color de la marca.
    expect(leerCopiaSinCifrar(JSON.stringify(copia)).datos.cuentas[0].color).toBe('#0E7C66');
  });
  // Una copia de una versión futura no se lee.
  it('rechaza copias de versiones más nuevas', () => {
    // Subimos la versión.
    const copia = JSON.parse(crearTextoCopia(DATOS, new Date()));
    // Versión 99.
    copia.version = 99;
    // Debe fallar.
    expect(() => leerCopiaSinCifrar(JSON.stringify(copia))).toThrow('versión más nueva');
  });
});

// Copias trucadas a propósito (prueba de intrusión): no deben colgar la app ni colar datos.
describe('leerCopia con copias trucadas', () => {
  // Textos que no son texto se corrigen (si llegaran como objetos, la pantalla fallaría al dibujarlos).
  it('corrige nombres y notas que no son texto', () => {
    // Copia normal.
    const copia = JSON.parse(crearTextoCopia(DATOS, new Date()));
    // Nombre de la cuenta como objeto.
    copia.datos.cuentas[0].nombre = { malo: true };
    // Nota del movimiento como lista.
    copia.datos.movimientos[0].nota = ['a', 'b'];
    // Nombre del sueldo como número.
    copia.datos.recurrentes[0].nombre = 42;
    // Leemos la copia.
    const leida = leerCopiaSinCifrar(JSON.stringify(copia));
    // El nombre de la cuenta pasa a "Sin nombre".
    expect(leida.datos.cuentas[0].nombre).toBe('Sin nombre');
    // La nota queda vacía.
    expect(leida.datos.movimientos[0].nota).toBe('');
    // El nombre del sueldo pasa a "Sin nombre".
    expect(leida.datos.recurrentes[0].nombre).toBe('Sin nombre');
  });
  // Un movimiento que no es ni gasto ni ingreso, o con una fecha rara, hace que la copia se rechace.
  it('rechaza movimientos con tipo o fecha inventados', () => {
    // Copia con un tipo inventado.
    const conTipo = JSON.parse(crearTextoCopia(DATOS, new Date()));
    // Tipo inventado.
    conTipo.datos.movimientos[0].tipo = 'robo';
    // Debe fallar.
    expect(() => leerCopiaSinCifrar(JSON.stringify(conTipo))).toThrow('dañada');
    // Copia con una fecha rara.
    const conFecha = JSON.parse(crearTextoCopia(DATOS, new Date()));
    // Fecha que no es AAAA-MM-DD.
    conFecha.datos.movimientos[0].fecha = '<img src=x>';
    // Debe fallar.
    expect(() => leerCopiaSinCifrar(JSON.stringify(conFecha))).toThrow('dañada');
  });
  // Los datos que la app no conoce se descartan, y "__proto__" no contamina los objetos de la app.
  it('descarta datos desconocidos y no se deja contaminar con __proto__', () => {
    // Copia normal.
    const copia = JSON.parse(crearTextoCopia(DATOS, new Date()));
    // Dato desconocido en una cuenta.
    copia.datos.cuentas[0].administrador = true;
    // Texto JSON con un "__proto__" escondido en un movimiento (así llegaría en un archivo real).
    const texto = JSON.stringify(copia).replace('"id":"m1"', '"id":"m1","__proto__":{"contaminado":true}');
    // Leemos la copia.
    const leida = leerCopiaSinCifrar(texto);
    // El dato desconocido no está.
    expect('administrador' in leida.datos.cuentas[0]).toBe(false);
    // El movimiento solo tiene los datos que la app conoce.
    expect(Object.keys(leida.datos.movimientos[0]).sort()).toEqual(['categoriaId', 'cuentaId', 'fecha', 'id', 'importe', 'nota', 'recurrenteId', 'tipo']);
    // Ni el movimiento ni ningún otro objeto heredan "contaminado".
    expect((leida.datos.movimientos[0] as unknown as Record<string, unknown>).contaminado).toBeUndefined();
    // Ningún objeto de la app.
    expect(({} as Record<string, unknown>).contaminado).toBeUndefined();
  });
  // Valores fuera de rango se corrigen.
  it('corrige tipos de cuenta, días del mes e IBAN no válidos', () => {
    // Copia normal.
    const copia = JSON.parse(crearTextoCopia(DATOS, new Date()));
    // Tipo de cuenta inventado.
    copia.datos.cuentas[0].tipo = 'secreta';
    // IBAN con caracteres raros.
    copia.datos.cuentas[0].iban = '<script>alert(1)</script>';
    // Día del mes imposible.
    copia.datos.recurrentes[0].diaDelMes = 400;
    // Leemos la copia.
    const leida = leerCopiaSinCifrar(JSON.stringify(copia));
    // Tipo "Otra".
    expect(leida.datos.cuentas[0].tipo).toBe('otra');
    // Sin IBAN.
    expect(leida.datos.cuentas[0].iban).toBeUndefined();
    // Día 1.
    expect(leida.datos.recurrentes[0].diaDelMes).toBe(1);
  });
});

// Pruebas de copias antiguas.
describe('leerCopia con copias de la versión 1', () => {
  // Las copias antiguas guardaban el reparto como un objeto y no tenían apariencia.
  it('adapta el reparto antiguo y pone la apariencia automática', () => {
    // Copia con el formato de la versión 1.
    const copia = JSON.parse(crearTextoCopia(DATOS, new Date()));
    // Versión 1.
    copia.version = 1;
    // Reparto antiguo.
    copia.datos.reparto = { gasto: 60, ahorro: 30, inversion: 10 };
    // Sin apariencia.
    delete copia.datos.apariencia;
    // Leemos la copia.
    const leida = leerCopiaSinCifrar(JSON.stringify(copia));
    // El reparto se convierte en secciones.
    expect(leida.datos.reparto).toEqual(seccionesBasicas(60, 30, 10));
    // Apariencia automática.
    expect(leida.datos.apariencia).toBe('sistema');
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
    const leida = leerCopiaSinCifrar(JSON.stringify(copia));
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
