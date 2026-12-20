(function () {
  var D = SCF_DATA, S = SCF;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var nf = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });
  var nf2 = new Intl.NumberFormat("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function pesos(v) { return (v < 0 ? "−$" : "$") + nf.format(Math.abs(Math.round(v))); }
  function num(el) { var s = String(el.value || "").replace(/[^\d]/g, ""); return s ? parseInt(s, 10) : 0; }
  var MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  var MES3 = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  var DIAS = ["dom","lun","mar","mié","jue","vie","sáb"];
  function fechaObj(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function fechaLarga(s) { var d = fechaObj(s); return d.getDate() + " de " + MESES[d.getMonth()] + " de " + d.getFullYear(); }
  function hoyISO() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

  // Campos de dinero: separador de miles mientras se escribe, sin mover el cursor
  // y dejando borrar un dígito aunque el cursor quede junto a un punto.
  function esDig(c) { return c >= "0" && c <= "9"; }
  function digitosAntes(str, i) { return str.slice(0, i).replace(/\D/g, "").length; }
  function formatear(el, digCursor) {
    var n = num(el), txt = n ? nf.format(n) : "";
    el.value = txt; el._prev = txt;
    if (digCursor == null || document.activeElement !== el) return;
    var pos = 0, vistos = 0;
    if (digCursor > 0) {
      for (pos = 0; pos < txt.length; pos++) {
        if (esDig(txt[pos]) && ++vistos === digCursor) { pos++; break; }
      }
    }
    try { el.setSelectionRange(pos, pos); } catch (e) { /* algunos navegadores no lo permiten */ }
  }
  function setMoney(el, n) { if (!el) return; el.value = n ? nf.format(Math.round(n)) : ""; el._prev = el.value; }
  $$("input[data-money]").forEach(function (el) {
    el._prev = el.value;
    // Borrar o suprimir sobre un punto: se elimina el dígito vecino en lugar del punto
    el.addEventListener("beforeinput", function (e) {
      if (e.inputType !== "deleteContentBackward" && e.inputType !== "deleteContentForward") return;
      var a = el.selectionStart, b = el.selectionEnd, v = el.value;
      if (a == null || a !== b) return;
      var atras = e.inputType === "deleteContentBackward", j = atras ? a - 1 : a;
      if (j < 0 || j >= v.length || esDig(v[j])) return;
      while (j >= 0 && j < v.length && !esDig(v[j])) j += atras ? -1 : 1;
      if (j < 0 || j >= v.length) return;
      e.preventDefault();
      el.value = v.slice(0, j) + v.slice(j + 1);
      try { el.setSelectionRange(j, j); } catch (err) { /* sin cursor */ }
      el.dispatchEvent(new Event("input", { bubbles: true }));
    });
    el.addEventListener("input", function (e) {
      var raw = el.value, p = el.selectionStart == null ? raw.length : el.selectionStart;
      var prev = el._prev || "";
      // Respaldo si el navegador no dejó cancelar el borrado: solo se borró un punto
      if (raw.length === prev.length - 1 && raw.replace(/\D/g, "") === prev.replace(/\D/g, "")) {
        if (e.inputType === "deleteContentForward") { raw = raw.slice(0, p) + raw.slice(p + 1); }
        else if (p > 0) { raw = raw.slice(0, p - 1) + raw.slice(p); p = p - 1; }
        el.value = raw;
      }
      var todos = raw.replace(/\D/g, ""), ceros = todos.match(/^0*/)[0].length;
      formatear(el, Math.max(digitosAntes(raw, p) - ceros, 0));
    });
  });

  // ---------- Calendario ----------
  var calForm = $("#cal-form");
  function gcalLink(v) {
    var d = v.fecha.replace(/-/g, "");
    var n = fechaObj(v.fecha); n.setDate(n.getDate() + 1);
    var d2 = n.getFullYear() + String(n.getMonth() + 1).padStart(2, "0") + String(n.getDate()).padStart(2, "0");
    var q = "action=TEMPLATE&text=" + encodeURIComponent("Vence: " + v.tipo) +
      "&dates=" + d + "/" + d2 +
      "&details=" + encodeURIComponent(v.detalle + ". Fecha según el Calendario Tributario DIAN 2026. Recursos: Solución Contable y Fiscal · WhatsApp 300 507 4934");
    return "https://calendar.google.com/calendar/render?" + q;
  }
  function renderCal() {
    var dos = $("#cal-nit").value.replace(/\D/g, "");
    var opts = {
      dos: dos,
      tipo: $("#cal-tipo").value,
      iva: $("#cal-iva").value,
      ret: $("#cal-ret").checked,
      rst: $("#cal-rst").checked
    };
    $("#cal-tipo").disabled = opts.rst;
    var box = $("#cal-res"), sum = $("#cal-next");
    if (dos.length < 2) {
      box.innerHTML = '<p class="hint">Escribe los dos últimos dígitos de tu NIT, sin el dígito de verificación.</p>';
      sum.innerHTML = "";
      return;
    }
    var list = S.vencimientos(opts);
    var hoy = hoyISO();
    var prox = list.filter(function (v) { return v.fecha >= hoy; })[0];
    if (prox) {
      var dias = S.diasEntre(hoy, prox.fecha);
      sum.innerHTML = '<span class="eyebrow">Tu próximo vencimiento</span>' +
        '<strong class="next-date">' + fechaLarga(prox.fecha) + '</strong>' +
        '<span class="next-what">' + prox.tipo + ' · ' + prox.detalle + '</span>' +
        '<span class="pill ' + (dias <= 7 ? "pill-urgent" : "pill-soon") + '">' + (dias === 0 ? "Vence hoy" : dias === 1 ? "Falta 1 día" : "Faltan " + dias + " días") + '</span>';
    } else {
      sum.innerHTML = '<span class="eyebrow">Tu próximo vencimiento</span><strong class="next-date">Sin vencimientos pendientes en 2026</strong><span class="next-what">El calendario 2027 se publica en diciembre.</span>';
    }
    if (!list.length) { box.innerHTML = '<p class="hint">Marca al menos una obligación.</p>'; return; }
    box.innerHTML = '<ol class="due-list">' + list.map(function (v) {
      var d = fechaObj(v.fecha), past = v.fecha < hoy, isNext = prox && v === prox;
      return '<li class="due' + (past ? " is-past" : "") + (isNext ? " is-next" : "") + '">' +
        '<time datetime="' + v.fecha + '"><span class="d">' + d.getDate() + '</span><span class="m">' + MES3[d.getMonth()] + ' ' + String(d.getFullYear()).slice(2) + '</span><span class="w">' + DIAS[d.getDay()] + '</span></time>' +
        '<div class="due-txt"><b>' + v.tipo + '</b><span>' + v.detalle + '</span></div>' +
        (past ? '<span class="due-st">Vencido</span>' : '<a class="due-add" href="' + gcalLink(v) + '" target="_blank" rel="noopener">Agregar a Google Calendar</a>') +
        '</li>';
    }).join("") + '</ol>';
  }
  if (calForm) {
    calForm.addEventListener("input", renderCal);
    calForm.addEventListener("change", renderCal);
    calForm.addEventListener("submit", function (e) { e.preventDefault(); renderCal(); });
    renderCal();
  }

  // ---------- Pestañas de calculadoras ----------
  var tabs = $$("[role=tab]");
  function openTab(id, focus) {
    tabs.forEach(function (t) {
      var on = t.getAttribute("aria-controls") === id;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    $$("[role=tabpanel]").forEach(function (p) { p.hidden = p.id !== id; });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { openTab(t.getAttribute("aria-controls")); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        var j = (i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
        openTab(tabs[j].getAttribute("aria-controls"), true);
      }
    });
  });
  if (location.hash && $(location.hash) && $(location.hash).getAttribute("role") === "tabpanel") openTab(location.hash.slice(1));
  $$("a[data-tab]").forEach(function (a) { a.addEventListener("click", function () { openTab(a.getAttribute("data-tab")); }); });

  function rows(arr) {
    return '<dl class="ledger">' + arr.map(function (r) {
      return '<div class="' + (r[2] || "") + '"><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>';
    }).join("") + '</dl>';
  }

  // UVT
  function calcUVT() {
    var y = $("#uvt-anio").value, U = D.uvt[y];
    var p = num($("#uvt-pesos")), u = parseFloat(String($("#uvt-uvt").value).replace(",", ".")) || 0;
    $("#uvt-res").innerHTML = rows([
      ["Valor de la UVT " + y, pesos(U)],
      [nf.format(p) + " pesos equivalen a", nf2.format(p / U) + " UVT", "total"],
      [nf2.format(u) + " UVT equivalen a", pesos(u * U), "total"],
      ["Redondeado al múltiplo de mil (art. 868 ET)", pesos(S.redMil(u * U))]
    ]);
  }
  // ¿Debo declarar?
  function calcDeclarar() {
    var ag = $("#dd-ag").value;
    var r = S.debeDeclarar(ag, {
      patrimonio: num($("#dd-pat")), ingresos: num($("#dd-ing")), tarjeta: num($("#dd-tc")),
      compras: num($("#dd-com")), consignaciones: num($("#dd-con")), iva: $("#dd-iva").checked
    });
    var head = r.debe
      ? '<p class="verdict yes"><b>Sí debes declarar renta</b> por el año gravable ' + ag + '. Motivo: ' + r.motivos.join("; ") + '.</p>'
      : '<p class="verdict no"><b>Con estos datos no estarías obligado</b> a declarar por el año gravable ' + ag + '. Aun así, declarar puede convenirte si te practicaron retenciones.</p>';
    $("#dd-res").innerHTML = head + rows(r.topes.map(function (t) {
      return [t.txt + " · tope " + nf.format(t.uvt) + " UVT", pesos(t.pesos) + (t.supera ? " · <em>superado</em>" : ""), t.supera ? "flag" : ""];
    }));
  }
  // Valores del año (UVT, salario mínimo, auxilio): se cargan al elegir el año y se pueden cambiar
  function notaAnio(box, anio) {
    if (!box) return;
    var P = S.params(anio);
    box.textContent = P.nota || "";
    box.hidden = !P.nota;
  }
  var rtAnio = $("#rt-anio");
  function cargarAnioRet() {
    var P = S.params(rtAnio.value);
    setMoney($("#rt-uvt"), P.uvt); setMoney($("#rt-smm"), P.smmlv);
    notaAnio($("#rt-nota"), rtAnio.value);
  }
  if (rtAnio) { rtAnio.addEventListener("change", cargarAnioRet); cargarAnioRet(); }
  var prAnio = $("#pr-anio");
  function cargarAnioPre() {
    var P = S.params(prAnio.value);
    setMoney($("#pr-smm"), P.smmlv); setMoney($("#pr-auxv"), P.aux);
    notaAnio($("#pr-nota"), prAnio.value);
  }
  function anioDesdeCorte() {
    var f = $("#pr-fin").value, y = f.slice(0, 4);
    if (S.fechaValida(f) && D.anios[y] && prAnio.value !== y) { prAnio.value = y; cargarAnioPre(); }
  }
  if (prAnio) {
    prAnio.addEventListener("change", cargarAnioPre);
    $("#pr-fin").addEventListener("change", anioDesdeCorte);
    cargarAnioPre(); anioDesdeCorte();
  }

  // Retención
  function calcRet() {
    var U = num($("#rt-uvt")), SM = num($("#rt-smm"));
    if (!U || !SM) { $("#rt-res").innerHTML = '<p class="hint">Escribe el valor de la UVT y del salario mínimo del año.</p>'; return; }
    var r = S.retencionSalarios({
      salario: num($("#rt-sal")), otros: num($("#rt-otros")), depend: $("#rt-dep").checked,
      vivienda: num($("#rt-viv")), prepagada: num($("#rt-pre")), voluntarios: num($("#rt-vol"))
    }, { uvt: U, smmlv: SM });
    var tr = r.rango.tarifa ? "(" + nf2.format(r.baseUVT) + " − " + r.rango.base + ") × " + Math.round(r.rango.tarifa * 100) + " %" + (r.rango.mas ? " + " + r.rango.mas + " UVT" : "") : "0 %";
    $("#rt-res").innerHTML = rows([
      ["UVT usada · salario mínimo", pesos(r.uvt) + " · " + pesos(r.smmlv)],
      ["Ingresos laborales del mes", pesos(r.ingresos)],
      ["(−) Aporte obligatorio a salud 4 %", pesos(r.salud)],
      ["(−) Aporte obligatorio a pensión 4 %", pesos(r.pension)],
      ["(−) Fondo de solidaridad pensional", pesos(r.solidaridad)],
      ["Ingreso neto", pesos(r.neto), "sub"],
      ["(−) Dependientes (10 %, máx. 32 UVT)", pesos(r.dDep)],
      ["(−) Intereses de vivienda (máx. 100 UVT)", pesos(r.dViv)],
      ["(−) Medicina prepagada (máx. 16 UVT)", pesos(r.dPre)],
      ["(−) Aportes voluntarios / AFC", pesos(r.vol)],
      ["(−) Renta exenta 25 % (máx. 790 UVT al año)", pesos(r.exenta25)],
      ["Límite 40 % y 1.340 UVT al año", "se aplican " + pesos(r.aplicados) + " de " + pesos(r.totalBeneficios)],
      ["Base gravable", pesos(r.base) + " · " + nf2.format(r.baseUVT) + " UVT", "sub"],
      ["Tabla del art. 383 ET", tr],
      ["Retención del mes", pesos(r.retencion), "total"]
    ]);
  }
  // Intereses de mora: meses con tasa publicada, tomados de los datos
  var moMes = $("#mo-mes");
  var MESES_TASA = Object.keys(D.moratorio).sort();
  function etiquetaMes(k) { var p = k.split("-"); var m = MESES[+p[1] - 1]; return m.charAt(0).toUpperCase() + m.slice(1) + " " + p[0]; }
  function mesSegunPago() {
    var f = $("#mo-pago").value, k = f.slice(0, 7);
    if (!S.fechaValida(f)) return;
    moMes.value = D.moratorio[k] ? k : (k > MESES_TASA[MESES_TASA.length - 1] ? D.moratorioVigente : MESES_TASA[0]);
  }
  if (moMes) {
    moMes.innerHTML = MESES_TASA.map(function (k) { return '<option value="' + k + '">' + etiquetaMes(k) + " · " + nf2.format(D.moratorio[k]) + " %</option>"; }).join("");
    moMes.value = D.moratorioVigente;
    $("#mo-pago").addEventListener("change", mesSegunPago);
    mesSegunPago();
  }
  function calcMora() {
    var mes = $("#mo-mes").value, tasa = D.moratorio[mes];
    var r = S.interesesMora(num($("#mo-cap")), $("#mo-venc").value, $("#mo-pago").value, tasa);
    if (!r) { $("#mo-res").innerHTML = '<p class="hint">Elige la fecha de vencimiento y la fecha de pago.</p>'; return; }
    var pago = $("#mo-pago").value.slice(0, 7);
    var aviso = !D.moratorio[pago] ? ' <p class="hint">La tasa de ' + MESES[+pago.slice(5, 7) - 1] + " de " + pago.slice(0, 4) + " aún no se ha publicado; usamos la del mes elegido.</p>" : "";
    $("#mo-res").innerHTML = rows([
      ["Días de mora", nf.format(r.dias)],
      ["Tasa de interés moratorio (" + mes.split("-").reverse().join("/") + ")", nf2.format(tasa) + " % E.A."],
      ["Fórmula", "capital × tasa ÷ " + r.base + " × días"],
      ["Intereses de mora", pesos(r.interes), "sub"],
      ["Valor a pagar (redondeado a mil)", pesos(r.redondeado), "total"]
    ]) + aviso;
  }
  // Sanción por extemporaneidad
  function calcSan() {
    var r = S.sancionExtemporaneidad(num($("#sa-imp")), $("#sa-venc").value, $("#sa-pres").value);
    if (!r) { $("#sa-res").innerHTML = '<p class="hint">Elige la fecha de vencimiento y la de presentación.</p>'; return; }
    var prop = D.anios[r.anio] && D.anios[r.anio].nota ? " · con la UVT propuesta" : "";
    $("#sa-res").innerHTML = rows([
      ["Meses o fracción de retraso", nf.format(r.meses)],
      ["5 % del impuesto por cada mes (tope 100 %)", pesos(r.calculada)],
      ["Sanción mínima " + r.anio + " (10 UVT" + prop + ")", pesos(r.minima)],
      ["Sanción a pagar" + (r.aplicaMinima ? " · aplica la mínima" : ""), pesos(r.sancion), "total"]
    ]);
  }
  // Prestaciones
  function calcPre() {
    var SM = num($("#pr-smm"));
    if (!SM) { $("#pr-res").innerHTML = '<p class="hint">Escribe el salario mínimo del año.</p>'; return; }
    var conAux = $("#pr-aux").checked;
    var r = S.prestaciones(num($("#pr-sal")), $("#pr-ini").value, $("#pr-fin").value, conAux, { smmlv: SM, aux: num($("#pr-auxv")) });
    if (!r) { $("#pr-res").innerHTML = '<p class="hint">Elige las fechas: «Hasta» debe ser igual o posterior a «Desde».</p>'; return; }
    $("#pr-res").innerHTML = rows([
      ["Días trabajados (año de 360 días)", nf.format(r.dias)],
      ["Auxilio de transporte incluido", r.aux ? pesos(r.aux) : (conAux ? "No aplica (salario > 2 SMMLV)" : "No incluido")],
      ["Cesantías", pesos(r.cesantias)],
      ["Intereses sobre cesantías (12 % anual)", pesos(r.intereses)],
      ["Prima de servicios del semestre (" + r.diasPrima + " días)", pesos(r.prima)],
      ["Vacaciones (15 días hábiles por año)", pesos(r.vacaciones)],
      ["Total estimado", pesos(r.total), "total"]
    ]);
  }
  var calcs = { "f-uvt": calcUVT, "f-dd": calcDeclarar, "f-rt": calcRet, "f-mo": calcMora, "f-sa": calcSan, "f-pr": calcPre };
  Object.keys(calcs).forEach(function (id) {
    var f = document.getElementById(id);
    if (!f) return;
    f.addEventListener("input", calcs[id]);
    f.addEventListener("change", calcs[id]);
    f.addEventListener("submit", function (e) { e.preventDefault(); calcs[id](); });
    calcs[id]();
  });
})();
