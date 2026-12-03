# Revisiones de arquitectura

En cada cambio de versión se revisa el código con la habilidad **`/improve-codebase-architecture`** (de las skills de Matt Pocock, ver [AGENTS.md](../../AGENTS.md)). Busca sitios donde la lógica está repartida o metida en una pantalla y propone **módulos más profundos**: una interfaz pequeña que esconde mucho trabajo, para que las reglas vivan en un solo sitio y se puedan probar con tests.

Aquí queda apuntado qué se revisó, qué se aplicó y qué se descartó (y por qué), para que la siguiente revisión no vuelva a proponer lo mismo sin un motivo nuevo.

## Palabras que se usan

| Palabra | Qué significa aquí |
| --- | --- |
| **Módulo** | Un archivo o grupo de funciones con una tarea (por ejemplo, `extractos/importacion.ts`). |
| **Interfaz** | Lo que hay que saber para usarlo: sus funciones exportadas, lo que reciben y lo que devuelven. |
| **Profundo** | Interfaz pequeña que esconde mucho trabajo. Lo contrario, **superficial**: casi tanto que saber como lo que hace. |
| **Costura** | El punto donde una pieza se une con otra y se podría cambiar una sin tocar la otra (por ejemplo, la pantalla y su cálculo). |
| **Localidad** | Que una regla esté en un solo sitio: un cambio o un error se arregla ahí y en ningún otro. |
| **Apalancamiento** | Cuántos sitios se benefician de un módulo (pantallas, asistente, tests). |

## 1.6.7 · 3 de diciembre de 2026

Primera revisión. El código ya estaba bien separado: los cálculos puros (`capacidad.ts`, `reparto/calculos.ts`, `cuentas/intereses.ts`, `prevision/calculos.ts`, `copia-seguridad/copia.ts`) son módulos profundos con sus tests. Los problemas estaban en **pantallas que decidían reglas** que no se podían probar.

### Aplicado (sin cambiar nada de lo que se ve)

| Módulo nuevo | Antes | Ahora |
| --- | --- | --- |
| `analisis/calculos.ts` → `calcularVistaPeriodo` | La pestaña Resumen manejaba dos resultados con nombres distintos (`ResumenMes` y `ResumenPeriodo`) y elegía cada cifra con seis «si es un mes… si no…». «¿Hay previstos?» se calculaba en la pantalla y otra vez en el análisis. | Una función decide qué enseña Resumen con un mes o con varios. La pantalla solo dibuja. 5 tests nuevos. |
| `plan-mensual/calculos.ts` → `planDelMes` | La pestaña Plan calculaba en la propia pantalla qué está cobrado o pagado, el importe real o previsto de cada fila y lo que falta por pagar; el asistente lo volvía a calcular a su manera en tres respuestas. | Una función da el Plan del mes completo; Plan y asistente la usan y dicen lo mismo. 3 tests nuevos. |
| `extractos/importacion.ts` → `prepararImportacion` | La pantalla de importar montaba la importación dos veces (vista previa del saldo y al guardar), cada una con sus propios pasos, y la regla de qué filas se añaden por defecto vivía en la pantalla. | Una función prepara la importación entera; la vista previa y el guardado la usan con los mismos datos, así lo que ves es lo que se guarda. 7 tests nuevos. |

### Descartado por ahora

| Candidato | Por qué no |
| --- | --- |
| Filtros de la lista de Movimientos (tipo, día, buscador) en una función | Solo lo usa una pantalla y son cuatro líneas: sacarlo no concentraría nada (módulo superficial). Revisar si otra pantalla necesita el mismo buscador. |
| Un `useDatosResumen()` para leer del almacén lo que necesitan los cálculos | Lo usan cuatro pantallas, pero cada una con un matiz (el reparto lee un borrador sin guardar). Poco apalancamiento. |
| Partir `seguridad/seguridad.ts` (cifrado, bloqueo y llaves) | Ya es un módulo profundo con sus tests y su auditoría (`docs/seguridad`). Tocarlo solo por orden arriesga el cifrado sin ganar nada. No se toca sin un motivo de seguridad. |
