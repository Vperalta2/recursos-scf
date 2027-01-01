/* Datos oficiales. Actualizado: 1 de enero de 2027.
   Fuentes: Calendario Tributario 2027 DIAN (Decreto 2229 de 2023; la DIAN advierte que puede ajustarse por la Ley 2646 de 2026),
   Res. DIAN 000045/2026 (UVT 2027), Res. DIAN 000238/2025 (UVT 2026), Res. DIAN 000193/2024 (UVT 2025),
   Decretos 1469 y 1470 de 2025 (SMMLV y auxilio de transporte 2026),
   Decretos 1985 y 1986 de 2026 (SMMLV y auxilio de transporte 2027),
   Ley 2646 de 2026, arts. 25, 47, 51 y 53 (salud y retención por salarios desde 2027),
   Res. SFC 1908/2026 (usura diciembre 2026), Res. SFC 2148/2026 (usura enero 2027), art. 635 ET. */
var SCF_DATA = {
  actualizado: "1 de enero de 2027",
  uvt: { 2025: 49799, 2026: 52374, 2027: 55673 },
  // Valores vigentes hoy (se usan por defecto)
  smmlv: 1927746,
  auxTransporte: 294254,
  // Valores por año para las calculadoras (el usuario puede cambiarlos en pantalla)
  anios: {
    2026: { uvt: 52374, smmlv: 1750905, aux: 249095, nota: "" },
    2027: { uvt: 55673, smmlv: 1927746, aux: 294254, nota: "" }
  },
  anioVigente: 2027,
  // Retención por salarios según el año del pago (art. 383 ET; topes de los arts. 206 num. 10 y 336 ET).
  // tabla: [desde UVT, hasta UVT, tarifa marginal, se resta UVT, se suma UVT].
  // salud: cotización del trabajador según el IBC en salarios mínimos (art. 204 Ley 100; desde 2027, art. 25 Ley 2646).
  retencion: {
    2026: {
      exenta25: 790, limite: 1340, norma: "tabla anterior a la Ley 2646",
      salud: [{ hasta: 25, tasa: 0.04 }],
      tabla: [[0, 95, 0, 0, 0], [95, 150, 0.19, 95, 0], [150, 360, 0.28, 150, 10], [360, 640, 0.33, 360, 69],
              [640, 945, 0.35, 640, 162], [945, 2300, 0.37, 945, 268], [2300, 999999999, 0.39, 2300, 770]]
    },
    2027: {
      exenta25: 630, limite: 1180, norma: "Ley 2646 de 2026",
      salud: [{ hasta: 3, tasa: 0.04 }, { hasta: 4, tasa: 0.045 }, { hasta: 10, tasa: 0.055 }, { hasta: 20, tasa: 0.06 }, { hasta: 25, tasa: 0.065 }],
      tabla: [[0, 65, 0, 0, 0], [65, 95, 0.09, 65, 0], [95, 150, 0.19, 95, 3], [150, 360, 0.28, 150, 13], [360, 640, 0.33, 360, 72],
              [640, 945, 0.35, 640, 164], [945, 2300, 0.37, 945, 271], [2300, 999999999, 0.39, 2300, 772]]
    }
  },
  usura: { mes: "enero de 2027", ea: 28.40, ibc: 18.93, resolucion: "Resolución Superfinanciera 2148 de 2026" },
  // Interés moratorio tributario (usura consumo y ordinario − 2 puntos), vigente al momento del pago
  moratorio: {
    "2026-01": 22.36, "2026-02": 23.23, "2026-03": 23.52, "2026-04": 24.76,
    "2026-05": 26.17, "2026-06": 26.79, "2026-07": 26.79, "2026-08": 27.66,
    "2026-09": 27.24, "2026-10": 26.59, "2026-11": 26.34,
    "2026-12": 27.27, "2027-01": 26.40
  },
  moratorioVigente: "2027-01",
  // Sanción mínima: 10 UVT redondeado a miles (art. 639 y 868 ET).
  sancionMinima: { 2026: 524000, 2027: 557000 },
  // Calendario DIAN 2027. Dígitos en orden 1,2,3,4,5,6,7,8,9,0 → índice 0..9
  cal: {
    anio: 2027,
    anioGravable: 2026,
    renta_gc: [
      { tipo: "Renta grandes contribuyentes", detalle: "Pago 1.ª cuota", mes: "2027-02", dias: [9,10,11,12,15,16,17,18,19,22] },
      { tipo: "Renta grandes contribuyentes", detalle: "Declaración y pago 2.ª cuota", mes: "2027-04", dias: [9,12,13,14,15,19,20,21,22,23] },
      { tipo: "Renta grandes contribuyentes", detalle: "Pago 3.ª cuota", mes: "2027-06", dias: [10,11,14,15,16,17,18,21,22,23] }
    ],
    renta_pj: [
      { tipo: "Renta personas jurídicas", detalle: "Declaración y pago 1.ª cuota", mes: "2027-05", dias: [12,13,14,17,18,19,20,21,24,25] },
      { tipo: "Renta personas jurídicas", detalle: "Pago 2.ª cuota", mes: "2027-07", dias: [13,14,15,16,19,21,22,23,26,27] }
    ],
    // Personas naturales: pares de los dos últimos dígitos (01-02 … 99-00) → fecha
    renta_pn: [
      "2027-08-10","2027-08-11","2027-08-12","2027-08-13","2027-08-17","2027-08-18","2027-08-19","2027-08-20","2027-08-23","2027-08-24",
      "2027-08-25","2027-08-26","2027-08-27",
      "2027-09-01","2027-09-02","2027-09-03","2027-09-06","2027-09-07","2027-09-08","2027-09-09","2027-09-10","2027-09-13","2027-09-14",
      "2027-09-15","2027-09-16","2027-09-17","2027-09-20","2027-09-21","2027-09-22","2027-09-23","2027-09-24","2027-09-27","2027-09-28",
      "2027-10-01","2027-10-04","2027-10-05","2027-10-06","2027-10-07","2027-10-08","2027-10-11","2027-10-12","2027-10-13","2027-10-14",
      "2027-10-15","2027-10-19","2027-10-20","2027-10-21","2027-10-22","2027-10-25","2027-10-26"
    ],
    iva_bim: [
      { periodo: "noviembre–diciembre de 2026", mes: "2027-01", dias: [13,14,15,18,19,20,21,22,25,26] },
      { periodo: "enero–febrero", mes: "2027-03", dias: [9,10,11,12,15,16,17,18,19,23] },
      { periodo: "marzo–abril", mes: "2027-05", dias: [12,13,14,17,18,19,20,21,24,25] },
      { periodo: "mayo–junio", mes: "2027-07", dias: [13,14,15,16,19,21,22,23,26,27] },
      { periodo: "julio–agosto", mes: "2027-09", dias: [9,10,13,14,15,16,17,20,21,22] },
      { periodo: "septiembre–octubre", mes: "2027-11", dias: [10,11,12,16,17,18,19,22,23,24] },
      { periodo: "noviembre–diciembre", mes: "2028-01", dias: [12,13,14,17,18,19,20,21,24,25] }
    ],
    iva_cuat: [
      { periodo: "septiembre–diciembre de 2026", mes: "2027-01", dias: [13,14,15,18,19,20,21,22,25,26] },
      { periodo: "enero–abril", mes: "2027-05", dias: [12,13,14,17,18,19,20,21,24,25] },
      { periodo: "mayo–agosto", mes: "2027-09", dias: [9,10,13,14,15,16,17,20,21,22] },
      { periodo: "septiembre–diciembre", mes: "2028-01", dias: [12,13,14,17,18,19,20,21,24,25] }
    ],
    retencion: [
      { periodo: "diciembre de 2026", mes: "2027-01", dias: [13,14,15,18,19,20,21,22,25,26] },
      { periodo: "enero", mes: "2027-02", dias: [9,10,11,12,15,16,17,18,19,22] },
      { periodo: "febrero", mes: "2027-03", dias: [9,10,11,12,15,16,17,18,19,23] },
      { periodo: "marzo", mes: "2027-04", dias: [9,12,13,14,15,19,20,21,22,23] },
      { periodo: "abril", mes: "2027-05", dias: [12,13,14,17,18,19,20,21,24,25] },
      { periodo: "mayo", mes: "2027-06", dias: [10,11,14,15,16,17,18,21,22,23] },
      { periodo: "junio", mes: "2027-07", dias: [13,14,15,16,19,21,22,23,26,27] },
      { periodo: "julio", mes: "2027-08", dias: [10,11,12,13,17,18,19,20,23,24] },
      { periodo: "agosto", mes: "2027-09", dias: [9,10,13,14,15,16,17,20,21,22] },
      { periodo: "septiembre", mes: "2027-10", dias: [11,12,13,14,15,19,20,21,22,25] },
      { periodo: "octubre", mes: "2027-11", dias: [10,11,12,16,17,18,19,22,23,24] },
      { periodo: "noviembre", mes: "2027-12", dias: [10,13,14,15,16,17,20,21,22,23] },
      { periodo: "diciembre", mes: "2028-01", dias: [12,13,14,17,18,19,20,21,24,25] }
    ],
    rst_anticipo: [
      { periodo: "noviembre–diciembre de 2026", mes: "2027-01", dias: [13,14,15,18,19,20,21,22,25,26] },
      { periodo: "enero–febrero", mes: "2027-05", dias: [12,13,14,17,18,19,20,21,24,25] },
      { periodo: "marzo–abril", mes: "2027-06", dias: [10,11,14,15,16,17,18,21,22,23] },
      { periodo: "mayo–junio", mes: "2027-07", dias: [13,14,15,16,19,21,22,23,26,27] },
      { periodo: "julio–agosto", mes: "2027-09", dias: [9,10,13,14,15,16,17,20,21,22] },
      { periodo: "septiembre–octubre", mes: "2027-11", dias: [10,11,12,16,17,18,19,22,23,24] },
      { periodo: "noviembre–diciembre", mes: "2028-01", dias: [12,13,14,17,18,19,20,21,24,25] }
    ],
    // RST declaración anual: abril, por pares de último dígito 1-2,3-4,5-6,7-8,9-0
    rst_anual: { mes: "2027-04", dias: [15,19,20,21,22] },
    rst_iva_anual: { mes: "2027-02", dias: [15,16,17,18,19] }
  }
};
if (typeof module !== "undefined") module.exports = SCF_DATA;
