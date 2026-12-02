// =============================================================================
// ASISTENTE · IMPUESTOS (ESPAÑA)
// -----------------------------------------------------------------------------
// Explicaciones generales sobre el IRPF, la renta y el IVA. Las cifras cambian
// con los años: cada respuesta recuerda confirmarlo en la Agencia Tributaria.
// =============================================================================

// Ayuda para añadir el tema.
import { conTema } from './crear';

// Aviso que cierran las respuestas de impuestos.
const AVISO = '\n(Información general para España. Confírmalo en la web de la Agencia Tributaria o con un asesor.)';

// Entradas de impuestos.
export const IMPUESTOS = conTema('impuestos', [
  // IRPF del ahorro.
  {
    id: 'irpf-ahorro',
    preguntas: ['¿Qué es el IRPF del ahorro?', 'Impuestos', '¿Cuánto pago de impuestos por mis inversiones?', 'Tramos del IRPF del ahorro', '¿Cómo tributan los intereses?', 'Impuestos de las ganancias', 'IRPF'],
    claves: ['irpf', 'tramos', 'ahorro', 'base del ahorro'],
    respuesta: 'Lo que ganas con tu dinero (intereses, dividendos, ganancia al vender una inversión) tributa en la **base del ahorro**, por tramos:\n• Hasta 6.000 €: **19 %**\n• De 6.000 a 50.000 €: **21 %**\n• De 50.000 a 200.000 €: **23 %**\n• De 200.000 a 300.000 €: **27 %**\n• Más de 300.000 €: **30 %**\nCada tramo solo se aplica a la parte que cae en él. Ejemplo: 10.000 € de ganancia → 6.000 × 19 % + 4.000 × 21 % = **1.980 €**. Pídeme «¿cuánto IRPF pago si gano 2.500 €?» y lo calculo.' + AVISO,
    relacionadas: ['calc-irpf', 'cuenta-irpf', 'compensar-perdidas'],
  },
  // Intereses de la cuenta: retención.
  {
    id: 'retencion-intereses',
    preguntas: ['¿Por qué me quitan dinero de los intereses?', 'Retención de los intereses de la cuenta', 'Me retienen el 19 %', '¿Tengo que declarar los intereses de la cuenta?'],
    claves: ['retencion', 'retienen', '19'],
    respuesta: 'Al pagarte intereses o dividendos, el banco te **retiene un 19 %** y lo ingresa a Hacienda por adelantado. En la declaración de la renta esos intereses ya aparecen (los comunica el banco) y la retención se resta de lo que pagas. Si tus ganancias del ahorro superan 6.000 €, la parte de arriba paga algo más (21 %).' + AVISO,
    relacionadas: ['irpf-ahorro', 'renta-declaracion'],
  },
  // Vender acciones o fondos.
  {
    id: 'ganancia-patrimonial',
    preguntas: ['¿Cuánto pago al vender acciones?', '¿Qué es una ganancia patrimonial?', 'Impuestos al vender un fondo', 'Tributar por vender un ETF', 'Plusvalías de bolsa'],
    claves: ['ganancia patrimonial', 'plusvalia', 'vender'],
    respuesta: 'Cuando vendes una inversión por más de lo que te costó, la diferencia (**ganancia patrimonial**) tributa en el IRPF del ahorro (19 %, 21 %... por tramos). Se calcula vendiendo primero lo que compraste primero (**FIFO**). Las comisiones de compra y venta se restan de la ganancia. Los fondos de inversión pueden **traspasarse** sin tributar; ETF y acciones no.' + AVISO,
    relacionadas: ['irpf-ahorro', 'compensar-perdidas', 'traspaso-fondos'],
  },
  // Compensar pérdidas.
  {
    id: 'compensar-perdidas',
    preguntas: ['¿Puedo compensar pérdidas de bolsa?', 'He perdido dinero en bolsa, ¿desgrava?', 'Compensar minusvalías', 'Pérdidas en la declaración', 'Regla de los dos meses'],
    claves: ['compensar', 'minusvalia', 'perdidas', 'dos meses'],
    respuesta: 'Sí: las **pérdidas** al vender se restan de tus ganancias del mismo año. Si sobran, se pueden compensar con intereses y dividendos (hasta un **25 %** de estos) y lo que quede, en los **4 años siguientes**. Ojo con la **regla de los 2 meses**: si recompras el mismo valor en los 2 meses anteriores o posteriores a vender con pérdidas, no puedes usar esa pérdida hasta que vendas lo recomprado.' + AVISO,
    relacionadas: ['ganancia-patrimonial', 'irpf-ahorro'],
  },
  // Declaración de la renta.
  {
    id: 'renta-declaracion',
    preguntas: ['¿Cuándo se hace la declaración de la renta?', 'Renta', 'La renta', 'Plazo de la renta', '¿Cómo hago la renta?', 'Borrador de la renta', 'Renta web', 'Campaña de la renta'],
    claves: ['renta', 'declaracion', 'borrador', 'campana'],
    respuesta: 'La campaña de la renta suele ir de **principios de abril a finales de junio** del año siguiente. Se hace en la web o app de la **Agencia Tributaria** (Renta WEB), con Cl@ve, certificado o número de referencia. Revisa siempre el **borrador** antes de confirmarlo: a veces faltan deducciones (alquiler, donativos, plan de pensiones, autonómicas...).' + AVISO,
    relacionadas: ['obligado-declarar', 'deducciones'],
  },
  // Obligación de declarar.
  {
    id: 'obligado-declarar',
    preguntas: ['¿Estoy obligado a hacer la renta?', '¿Tengo que declarar?', 'Límite para hacer la declaración', 'Si gano menos de 22.000 €, ¿declaro?', 'Dos pagadores'],
    claves: ['obligado', 'tengo que declarar', '22000', 'pagadores'],
    respuesta: 'En general, con **un solo pagador** no estás obligado si tu sueldo bruto no pasa de **22.000 €** al año. Con **dos o más pagadores**, si el segundo y siguientes te pagaron más de 1.500 €, el límite baja (alrededor de **15.876 €**). Hay más casos (alquileres, ganancias del ahorro por encima de 1.600 €...). Aunque no estés obligado, **puede salirte a devolver**: mira el borrador.' + AVISO,
    relacionadas: ['renta-declaracion', 'retencion-irpf'],
  },
  // Retención del IRPF en la nómina.
  {
    id: 'retencion-irpf',
    preguntas: ['¿Qué es la retención de IRPF de la nómina?', '¿Por qué me quitan tanto IRPF?', 'Subir la retención', 'Porcentaje de IRPF en la nómina', 'Me sale a pagar la renta'],
    claves: ['retencion nomina', 'porcentaje irpf', 'a pagar'],
    respuesta: 'Cada mes tu empresa te **retiene una parte del sueldo** a cuenta del IRPF y la ingresa a Hacienda. En la declaración se compara lo retenido con lo que realmente te toca pagar: si te retuvieron de más, te devuelven; si de menos, pagas. Si cada año te sale a pagar mucho, puedes pedir a tu empresa que **suba tu retención**.' + AVISO,
    relacionadas: ['bruto-neto', 'renta-declaracion'],
  },
  // Deducciones.
  {
    id: 'deducciones',
    preguntas: ['¿Qué me puedo desgravar en la renta?', 'Deducciones de la renta', 'Desgravar alquiler', 'Desgravar donativos', '¿Qué desgrava?'],
    claves: ['desgravar', 'deducciones', 'deduccion', 'donativos'],
    respuesta: 'Algunas habituales: aportaciones a **planes de pensiones** (reducen la base), **donativos** a ONG (con deducción alta en los primeros 250 €), **maternidad** y familia numerosa, **cuotas sindicales** y, según tu comunidad autónoma, alquiler de vivienda habitual para jóvenes, gastos de estudios, guardería... Las deducciones autonómicas cambian mucho: revísalas en el borrador.' + AVISO,
    relacionadas: ['plan-pensiones', 'renta-declaracion'],
  },
  // IVA.
  {
    id: 'iva',
    preguntas: ['¿Qué es el IVA?', '¿Cuánto es el IVA?', 'Tipos de IVA', 'IVA reducido', 'Calcular el IVA'],
    claves: ['iva'],
    respuesta: 'El **IVA** es el impuesto que se paga al comprar. En España hay tres tipos: **21 %** general, **10 %** reducido (hostelería, transporte, algunos alimentos) y **4 %** superreducido (pan, leche, frutas, verduras, libros, medicamentos...). Para quitar el IVA del 21 % a un precio, divídelo entre 1,21. Pregúntame «¿cuánto es el 21 % de 80?» y lo calculo.' + AVISO,
    relacionadas: ['calc-porcentaje', 'ingresos-irregulares'],
  },
  // Modelo 720 y 721.
  {
    id: 'modelo-720',
    preguntas: ['¿Qué es el modelo 720?', '¿Tengo que declarar mi cuenta en el extranjero?', 'Modelo 721 de criptomonedas', 'Cuenta en un banco de fuera', 'Bróker extranjero y Hacienda'],
    claves: ['720', '721', 'extranjero', 'fuera'],
    respuesta: 'Si tienes en el **extranjero** más de **50.000 €** en cuentas, valores o inmuebles (por cada grupo), debes informar con el **modelo 720** (entre enero y marzo). Para **criptomonedas** en plataformas extranjeras por encima de 50.000 € existe el **modelo 721**. Es solo informativo: los rendimientos se declaran en la renta como siempre.' + AVISO,
    relacionadas: ['criptomonedas', 'renta-declaracion'],
  },
  // Impuesto de un piso: alquiler.
  {
    id: 'impuestos-alquiler',
    preguntas: ['¿Cómo tributa el alquiler que cobro?', 'Impuestos por alquilar mi piso', 'Declarar un alquiler', 'Reducción por alquiler de vivienda'],
    claves: ['alquiler cobrado', 'alquilar piso', 'arrendamiento'],
    respuesta: 'El alquiler que cobras es **rendimiento del capital inmobiliario**: se declara en la renta restando los gastos deducibles (IBI, comunidad, seguros, reparaciones, intereses de la hipoteca, amortización...). Si es vivienda habitual del inquilino, puede haber una **reducción** del rendimiento neto (su porcentaje depende de la fecha del contrato y la zona).' + AVISO,
    relacionadas: ['invertir-inmuebles', 'renta-declaracion'],
  },
]);
