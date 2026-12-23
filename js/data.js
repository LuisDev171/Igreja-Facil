/* Igreja Fácil | dados e regras (salvos no navegador). */
var Ig = (function () {
  var K = "igreja-facil-v1", D, DIA = 86400000;
  var ENT = ["Dízimo", "Oferta", "Campanha", "Outros"], SAI = ["Aluguel", "Água e luz", "Manutenção", "Ajuda social", "Outros"], PAPEIS = ["Membro", "Líder", "Visitante"];
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function novo() { return { cfg: { nome: "", resp: "", tel: "" }, mem: [], lan: [], eve: [] }; }
  function carregar() { try { var x = JSON.parse(localStorage.getItem(K)); if (x && x.cfg && Array.isArray(x.mem) && Array.isArray(x.lan) && Array.isArray(x.eve)) return x; } catch (e) {} return novo(); }
  function salvar() { try { localStorage.setItem(K, JSON.stringify(D)); return true; } catch (e) { return false; } }
  D = carregar();
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function iso(ts) { var d = new Date(ts); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function hoje() { return iso(Date.now()); }
  function dt(s) { return new Date(s + "T12:00:00"); }
  function addDias(s, n) { return iso(dt(s).getTime() + n * DIA); }
  function difDias(a, b) { return Math.round((dt(b) - dt(a)) / DIA); }
  function valida(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || "") && iso(dt(s)) === s; }
  var SEM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"], MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function dataCurta(s) { if (!valida(s)) return ""; var d = difDias(hoje(), s); if (d === 0) return "hoje"; if (d === 1) return "amanhã"; if (d === -1) return "ontem"; return SEM[dt(s).getDay()] + " " + s.slice(8) + "/" + s.slice(5, 7); }
  function dataBr(s) { return valida(s) ? s.slice(8) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4) : ""; }
  function mesNome(ym) { return MES[parseInt(ym.slice(5), 10) - 1] + "/" + ym.slice(0, 4); }
  function addMes(ym, n) { var a = parseInt(ym.slice(0, 4), 10), m = parseInt(ym.slice(5), 10) - 1 + n; a += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return a + "-" + pad(m + 1); }
  function dig(t) { return String(t || "").replace(/\D/g, ""); }
  function maskFone(v) { var d = dig(v).slice(0, 11), o = ""; if (d.length > 0) o = "(" + d.slice(0, 2); if (d.length >= 3) o += ") " + d.slice(2, d.length > 10 ? 7 : 6); var c = d.length > 10 ? 7 : 6; if (d.length > c) o += "-" + d.slice(c); return o; }
  function num(v) { var t = String(v == null ? "" : v).trim(); if (t.indexOf(",") >= 0) t = t.replace(/\./g, "").replace(",", "."); var n = parseFloat(t); return isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 0; }
  function rs(v) { return "R$ " + (Math.round(v * 100) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function r2(v) { return Math.round(v * 100) / 100; }
  function mem(id) { return D.mem.find(function (m) { return m.id === id; }); }
  function ordMem(l) { return l.slice().sort(function (a, b) { return a.nome.localeCompare(b.nome, "pt-BR"); }); }
  function memAdd(d) {
    var n = String(d.nome || "").trim(); if (n.length < 2) return { erro: "Digite o nome." };
    if (d.nasc && !valida(d.nasc)) return { erro: "A data de nascimento está inválida." };
    var m = { id: uid(), nome: n.slice(0, 60), tel: dig(d.tel), nasc: d.nasc || "", papel: PAPEIS.indexOf(d.papel) >= 0 ? d.papel : "Membro", obs: String(d.obs || "").trim().slice(0, 200) };
    D.mem.push(m); salvar(); return { mem: m };
  }
  function memUpd(id, d) { var m = mem(id); if (!m) return { erro: "Pessoa não encontrada." }; var n = String(d.nome || "").trim(); if (n.length < 2) return { erro: "Digite o nome." }; if (d.nasc && !valida(d.nasc)) return { erro: "A data de nascimento está inválida." }; m.nome = n.slice(0, 60); m.tel = dig(d.tel); m.nasc = d.nasc || ""; m.papel = PAPEIS.indexOf(d.papel) >= 0 ? d.papel : "Membro"; m.obs = String(d.obs || "").trim().slice(0, 200); salvar(); return { ok: true }; }
  function memDel(id) { D.mem = D.mem.filter(function (m) { return m.id !== id; }); D.lan.forEach(function (l) { if (l.mem === id) l.mem = ""; }); salvar(); }
  function lanAdd(d) {
    var v = num(d.valor), t = d.tipo === "s" ? "s" : "e"; if (!(v > 0)) return { erro: "Digite o valor." }; if (!valida(d.data)) return { erro: "Escolha a data." };
    var cats = t === "e" ? ENT : SAI, l = { id: uid(), tipo: t, cat: cats.indexOf(d.cat) >= 0 ? d.cat : "Outros", valor: v, data: d.data, mem: t === "e" && d.mem && mem(d.mem) ? d.mem : "", desc: String(d.desc || "").trim().slice(0, 60), ts: Date.now() };
    D.lan.push(l); salvar(); return { lan: l };
  }
  function lanDel(id) { D.lan = D.lan.filter(function (l) { return l.id !== id; }); salvar(); }
  function lanMes(ym) { return D.lan.filter(function (l) { return l.data.slice(0, 7) === ym; }).sort(function (a, b) { return a.data < b.data ? 1 : a.data > b.data ? -1 : b.ts - a.ts; }); }
  function caixa(ym) {
    var ent = 0, sai = 0, ea = 0, sa = 0, cat = {};
    D.lan.forEach(function (l) { var no = l.data.slice(0, 7) === ym; if (l.tipo === "e") { ea += l.valor; if (no) { ent += l.valor; cat[l.cat] = (cat[l.cat] || 0) + l.valor; } } else { sa += l.valor; if (no) sai += l.valor; } });
    return { ent: r2(ent), sai: r2(sai), mes: r2(ent - sai), saldo: r2(ea - sa), cat: Object.keys(cat).map(function (c) { return { c: c, v: r2(cat[c]) }; }).sort(function (a, b) { return b.v - a.v; }) };
  }
  function doMembro(id, ano) { var s = 0, l = D.lan.filter(function (x) { return x.mem === id && x.tipo === "e" && (!ano || x.data.slice(0, 4) === ano); }).sort(function (a, b) { return a.data < b.data ? 1 : -1; }); l.forEach(function (x) { s += x.valor; }); return { l: l, total: r2(s) }; }
  function eveAdd(d) { var t = String(d.titulo || "").trim(); if (t.length < 2) return { erro: "Digite o nome do evento." }; if (!valida(d.data)) return { erro: "Escolha a data." }; var e = { id: uid(), titulo: t.slice(0, 60), data: d.data, hora: /^\d{2}:\d{2}$/.test(d.hora || "") ? d.hora : "", local: String(d.local || "").trim().slice(0, 60), ts: Date.now() }; D.eve.push(e); salvar(); return { eve: e }; }
  function eveDel(id) { D.eve = D.eve.filter(function (e) { return e.id !== id; }); salvar(); }
  function eve(id) { return D.eve.find(function (e) { return e.id === id; }); }
  function proximos(n) { var h = hoje(); return D.eve.filter(function (e) { return e.data >= h; }).sort(function (a, b) { return a.data < b.data ? -1 : a.data > b.data ? 1 : (a.hora < b.hora ? -1 : 1); }).slice(0, n || 6); }
  function aniv(ym) {
    var mm = ym.slice(5), a = parseInt(ym.slice(0, 4), 10), h = hoje();
    return D.mem.filter(function (m) { return m.nasc && m.nasc.slice(5, 7) === mm; }).map(function (m) { var dia = parseInt(m.nasc.slice(8), 10), ano = parseInt(m.nasc.slice(0, 4), 10); return { m: m, dia: dia, idade: ano > 1900 ? a - ano : 0, hoje: ym + "-" + pad(dia) === h }; }).sort(function (x, y) { return x.dia - y.dia; });
  }
  function wa(tel, t) { var n = dig(tel); if (n && n.length <= 11) n = "55" + n; return "https://wa.me/" + (n || "") + "?text=" + encodeURIComponent(t); }
  function assin() { var c = D.cfg; return c.nome ? "\n" + (c.resp ? c.resp + " · " : "") + c.nome : ""; }
  function pn(m) { return m.nome.split(" ")[0]; }
  function linkParabens(m) { if (!m.tel) return ""; return wa(m.tel, "Parabéns, " + pn(m) + "! Que Deus abençoe a sua vida neste novo ciclo. Feliz aniversário! 🎂" + assin()); }
  function linkAviso(e) { return wa("", "Aviso: " + e.titulo + "\n" + dataCurta(e.data) + " (" + dataBr(e.data) + ")" + (e.hora ? " às " + e.hora : "") + (e.local ? "\nLocal: " + e.local : "") + "\nContamos com você!" + assin()); }
  function linkBoasVindas(m) { if (!m.tel) return ""; return wa(m.tel, "Olá, " + pn(m) + "! Foi uma alegria receber você. A casa é sua, volte sempre!" + assin()); }
  function cfgSalvar(d) { D.cfg.nome = String(d.nome || "").trim().slice(0, 60); D.cfg.resp = String(d.resp || "").trim().slice(0, 40); D.cfg.tel = dig(d.tel); salvar(); }
  function demo() {
    D.cfg.nome = D.cfg.nome || "Igreja Vida Nova"; D.cfg.resp = D.cfg.resp || "Pr. Marcos"; D.cfg.tel = D.cfg.tel || "12992498702";
    var h = hoje(), ym = h.slice(0, 7), a = parseInt(ym.slice(0, 4), 10), m1 = addMes(ym, -1), m2 = addMes(ym, -2);
    function M(n, t, nasc, p) { var m = { id: uid(), nome: n, tel: t, nasc: nasc, papel: p || "Membro", obs: "" }; D.mem.push(m); return m; }
    var mm = ym.slice(5);
    var s = [M("Ana Beatriz Lima", "12991110101", "1988-" + mm + "-" + pad(parseInt(h.slice(8), 10))), M("Carlos Eduardo Souza", "12991110102", "1975-" + mm + "-28"), M("Dona Lúcia Ramos", "12991110103", "1951-" + mm + "-30", "Membro"), M("Pedro Henrique Alves", "12991110104", "1999-03-14", "Líder"), M("Mariana Costa", "12991110105", "1992-07-09", "Líder"), M("Seu Joaquim Dias", "12991110106", "1948-11-02"), M("Fernanda Rocha", "12991110107", "2001-05-20"), M("Rafael Torres", "12991110108", "1985-09-17", "Visitante"), M("Juliana Prado", "12991110109", "1994-" + mm + "-" + pad(Math.min(28, parseInt(h.slice(8), 10) + 3))), M("Tiago Menezes", "12991110110", "1980-01-25")];
    function L(t, cat, v, ymm, dia, mi, desc) { D.lan.push({ id: uid(), tipo: t, cat: cat, valor: v, data: ymm + "-" + pad(dia), mem: mi >= 0 ? s[mi].id : "", desc: desc || "", ts: Date.now() + D.lan.length }); }
    [m2, m1, ym].forEach(function (y, k) {
      L("e", "Dízimo", 300, y, 5, 0); L("e", "Dízimo", 450, y, 6, 1); L("e", "Dízimo", 200, y, 6, 3); L("e", "Dízimo", 350, y, 12, 4); L("e", "Oferta", 380 + k * 40, y, 7, -1, "Culto de domingo"); L("e", "Oferta", 420, y, 14, -1, "Culto de domingo"); if (k === 2) L("e", "Campanha", 600, y, 10, -1, "Cestas de Natal");
      L("s", "Aluguel", 1200, y, 8, -1); L("s", "Água e luz", 310 + k * 15, y, 12, -1); L("s", "Manutenção", k === 1 ? 420 : 150, y, 15, -1, k === 1 ? "Som da igreja" : "Limpeza"); if (k === 2) L("s", "Ajuda social", 400, y, 18, -1, "Cestas básicas");
    });
    function E(dias, t, hr, loc) { D.eve.push({ id: uid(), titulo: t, data: addDias(h, dias), hora: hr, local: loc, ts: Date.now() + D.eve.length }); }
    E(1, "Ensaio do coral", "19:30", "Salão principal"); E(3, "Culto de Natal", "19:00", "Templo"); E(6, "Reunião dos líderes", "20:00", "Sala 2"); E(10, "Culto de virada", "22:30", "Templo");
    salvar();
  }
  return { D: function () { return D; }, ENT: ENT, SAI: SAI, PAPEIS: PAPEIS, salvar: salvar, esc: esc, hoje: hoje, addMes: addMes, addDias: addDias, dataCurta: dataCurta, dataBr: dataBr, mesNome: mesNome, valida: valida, dig: dig, maskFone: maskFone, num: num, rs: rs, mem: mem, ordMem: ordMem, memAdd: memAdd, memUpd: memUpd, memDel: memDel, lanAdd: lanAdd, lanDel: lanDel, lanMes: lanMes, caixa: caixa, doMembro: doMembro, eve: eve, eveAdd: eveAdd, eveDel: eveDel, proximos: proximos, aniv: aniv, linkParabens: linkParabens, linkAviso: linkAviso, linkBoasVindas: linkBoasVindas, cfgSalvar: cfgSalvar, demo: demo,
    exportar: function () { return JSON.stringify(D); },
    importar: function (t) { var x = JSON.parse(t); if (!x || !x.cfg || !Array.isArray(x.mem) || !Array.isArray(x.lan) || !Array.isArray(x.eve)) throw new Error("arquivo inválido"); D = x; salvar(); } };
})();
