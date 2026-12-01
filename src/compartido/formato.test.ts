// Pruebas automáticas de las funciones de formato (se ejecutan con "npm test").

// Importamos las funciones que vamos a probar.
import { formatearPorcentaje, parsearImporte, redondear } from './formato';

// Grupo de pruebas de parsearImporte: comprobamos que entiende lo que escribe el usuario.
describe('parsearImporte', () => {
  // Formatos con coma decimal (español).
  it('entiende importes con coma decimal', () => {
    expect(parsearImporte('12,50')).toBe(12.5); // Coma decimal.
    expect(parsearImporte('1.234,56')).toBe(1234.56); // Punto de miles y coma decimal.
    expect(parsearImporte('0,99')).toBe(0.99); // Céntimos.
  });

  // Formatos con punto decimal (inglés).
  it('entiende importes con punto decimal', () => {
    expect(parsearImporte('12.5')).toBe(12.5); // Punto decimal.
    expect(parsearImporte('1,234.56')).toBe(1234.56); // Coma de miles y punto decimal.
  });

  // Puntos de miles sin decimales.
  it('trata "1.500" como mil quinientos', () => {
    expect(parsearImporte('1.500')).toBe(1500); // Un punto con 3 cifras detrás = miles.
    expect(parsearImporte('1.000.000')).toBe(1000000); // Varios puntos = miles.
  });

  // Espacios y símbolos de moneda.
  it('ignora espacios y símbolos de moneda', () => {
    expect(parsearImporte(' 25 € ')).toBe(25); // Espacios y euro.
    expect(parsearImporte('$40')).toBe(40); // Dólar.
  });

  // Textos que no son importes.
  it('devuelve null si el texto no es un importe', () => {
    expect(parsearImporte('')).toBeNull(); // Vacío.
    expect(parsearImporte('abc')).toBeNull(); // Letras.
    expect(parsearImporte('12,345')).toBeNull(); // Tres decimales no tiene sentido en dinero.
  });
});

// Pruebas del redondeo a céntimos.
describe('redondear', () => {
  // El clásico problema de los decimales en informática.
  it('evita errores de decimales', () => {
    expect(redondear(0.1 + 0.2)).toBe(0.3); // 0,1 + 0,2 debe dar 0,3 exacto.
  });
});

// Pruebas del formato de porcentaje.
describe('formatearPorcentaje', () => {
  // Convierte proporciones en porcentajes redondeados.
  it('muestra proporciones como porcentaje', () => {
    expect(formatearPorcentaje(0.456)).toBe('46 %'); // Redondea al entero.
    expect(formatearPorcentaje(1)).toBe('100 %'); // Completo.
  });
});

// Importamos las funciones de formato añadidas para los porcentajes y los gráficos.
import { formatearCompacto, numeroATexto, porcentajeATexto } from './formato';

// Pruebas del formato de números, porcentajes y cifras abreviadas.
describe('numeroATexto, porcentajeATexto y formatearCompacto', () => {
  // Coma decimal y como mucho 2 decimales.
  it('muestra números y porcentajes con coma decimal', () => {
    expect(numeroATexto(12.8205)).toBe('12,82'); // Redondea a 2 decimales.
    expect(numeroATexto(15)).toBe('15'); // Sin decimales sobrantes.
    expect(porcentajeATexto(12.5)).toBe('12,5 %'); // Porcentaje.
  });
  // Cifras abreviadas para los ejes.
  it('abrevia los importes grandes', () => {
    expect(formatearCompacto(950, 'EUR')).toBe('950 €'); // Menos de mil.
    expect(formatearCompacto(10500, 'EUR')).toBe('10,5 mil €'); // Miles.
    expect(formatearCompacto(2300000, 'EUR')).toBe('2,3 M€'); // Millones.
  });
});
