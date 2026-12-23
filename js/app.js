(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = Ig.esc, rs = Ig.rs, app = $("#app");
  var S = { tab: "inicio", mid: null, form: null, yc: Ig.hoje().slice(0, 7), tipo: "e", toastT: null };

  function k(v) { return "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function toast(m) { var t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(S.toastT); S.toastT = setTimeout(function () { t.hidden = true; }, 3500); }
  function marca(tab) { $$("#abas button").forEach(function (b) { if (b.dataset.tab === tab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }); }
  function ir(tab) { S.tab = tab; S.mid = S.form = null; marca(tab); pinta(); window.scrollTo(0, 0); }
  function topo() { window.scrollTo(0, 0); }
  function pinta() {
    $("#negocio").textContent = Ig.D().cfg.nome || "";
    if (S.form) return S.form.t === "mem" ? telaFormMem(S.form.id) : telaFormEve();
    if (S.mid) return telaMembro(Ig.mem(S.mid));
    ({ inicio: telaInicio, membros: telaMembros, caixa: telaCaixa, ajustes: telaAjustes })[S.tab]();
  }
  var HYM = function () { return Ig.hoje().slice(0, 7); };

  /* ---------- Início ---------- */
  function telaInicio() {
    var ym = HYM(), an = Ig.aniv(ym), ev = Ig.proximos(6), c = Ig.caixa(ym), vazio = !Ig.D().mem.length && !Ig.D().lan.length && !Ig.D().eve.length;
    if (vazio) { app.innerHTML = '<div class="vazio"><b>Comece cadastrando as pessoas</b><p>Cadastre membros, lance as ofertas e marque os eventos. Ou veja o app com exemplos.</p><div class="bt" style="justify-content:center"><button type="button" class="btn primary" data-novomem>Novo membro</button><button type="button" class="btn" data-demo>Ver com exemplos</button></div></div>'; return; }
    app.innerHTML = '<section class="cards"><div class="num"><b>' + Ig.D().mem.length + '</b><span>pessoas cadastradas</span></div><div class="num ' + (c.mes < 0 ? "bad" : "ok") + '"><b>' + k(c.mes) + '</b><span>saldo do mês</span></div><div class="num"><b>' + an.length + '</b><span>aniversários no mês</span></div></section>' +
      '<div class="topo2"><h1>Agenda</h1><button type="button" class="btn primary" data-novoeve>Novo evento</button></div>' +
      (ev.length ? ev.map(function (e) { return '<div class="row"><div class="item" style="cursor:default"><span class="tx"><b>' + esc(e.titulo) + '</b><small>' + Ig.dataCurta(e.data) + (e.hora ? " às " + esc(e.hora) : "") + (e.local ? " · " + esc(e.local) : "") + '</small></span></div><a class="mini" target="_blank" rel="noopener" href="' + esc(Ig.linkAviso(e)) + '">Avisar</a><button type="button" class="x" data-deleve="' + e.id + '" aria-label="Excluir evento ' + esc(e.titulo) + '">×</button></div>'; }).join("") : '<div class="vazio"><p>Nenhum evento marcado.</p></div>') +
      '<h2 class="sec">Aniversariantes de ' + Ig.mesNome(ym).split("/")[0] + '</h2>' +
      (an.length ? an.map(function (x) { var l = Ig.linkParabens(x.m); return '<div class="row"><button type="button" class="item" data-mem="' + x.m.id + '"><span class="tx"><b><span class="dia">' + x.dia + '</span>' + esc(x.m.nome) + '</b><small>' + (x.hoje ? "Hoje!" : "Dia " + x.dia) + (x.idade ? " · " + x.idade + " anos" : "") + '</small></span></button>' + (l ? '<a class="mini" target="_blank" rel="noopener" href="' + esc(l) + '">Parabéns</a>' : "") + '</div>'; }).join("") : '<div class="vazio"><p>Nenhum aniversariante neste mês.</p></div>');
  }

  /* ---------- Membros ---------- */
  function telaMembros() {
    var l = Ig.ordMem(Ig.D().mem);
    app.innerHTML = '<div class="topo2"><h1>Pessoas</h1><button type="button" class="btn primary" data-novomem>Novo membro</button></div>' +
      (l.length ? l.map(function (m) { return '<button type="button" class="item" data-mem="' + m.id + '"><span class="tx"><b>' + esc(m.nome) + '</b><small>' + esc(m.papel) + (m.nasc ? " · " + Ig.dataBr(m.nasc).slice(0, 5) : "") + '</small></span>' + (m.papel === "Visitante" ? '<span class="tag amb">Visitante</span>' : m.papel === "Líder" ? '<span class="tag ok">Líder</span>' : '') + '</button>'; }).join("") : '<div class="vazio"><b>Nenhuma pessoa cadastrada</b><p>Cadastre o primeiro membro ou visitante.</p><button type="button" class="btn primary" data-novomem>Novo membro</button></div>');
  }
  function telaMembro(m) {
    if (!m) { S.mid = null; return pinta(); }
    var ano = Ig.hoje().slice(0, 4), c = Ig.doMembro(m.id, ano), pa = Ig.linkParabens(m), bv = Ig.linkBoasVindas(m);
    app.innerHTML = '<div class="bar"><button type="button" class="btn" data-voltar>← Voltar</button></div>' +
      '<section class="bloco cab"><div class="topo2"><h1>' + esc(m.nome) + '</h1><button type="button" class="btn leve" data-edmem>Editar</button></div><p>' + esc(m.papel) + '</p>' + (m.tel ? '<p>' + esc(Ig.maskFone(m.tel)) + '</p>' : '') + (m.nasc ? '<p>Aniversário: ' + Ig.dataBr(m.nasc).slice(0, 5) + '</p>' : '') + (m.obs ? '<p>' + esc(m.obs) + '</p>' : '') + '</section>' +
      '<div class="acoes">' + (bv ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(bv) + '">' + (m.papel === "Visitante" ? "Dar boas-vindas" : "Chamar no WhatsApp") + '</a>' : '') + (pa && m.nasc ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(pa) + '">Mandar parabéns</a>' : '') + '</div>' +
      '<section class="bloco"><h2>Contribuições em ' + ano + '</h2>' + (c.l.length ? '<div class="linha t"><span>Total</span><b>' + rs(c.total) + '</b></div><ul class="its">' + c.l.slice(0, 8).map(function (x) { return '<li><span>' + esc(x.cat) + '<small>' + Ig.dataBr(x.data).slice(0, 5) + '</small></span><b>' + rs(x.valor) + '</b></li>'; }).join("") + '</ul>' : '<p class="dica">Nenhuma contribuição identificada. No Caixa, escolha a pessoa ao lançar uma entrada, se quiser acompanhar.</p>') + '</section>';
  }
  function telaFormMem(id) {
    var m = id ? Ig.mem(id) : { nome: "", tel: "", nasc: "", papel: "Membro", obs: "" };
    app.innerHTML = '<form id="fMem" novalidate autocomplete="off"><div class="bar"><button type="button" class="btn" data-cancel>← Cancelar</button></div><section class="bloco"><h2>' + (id ? "Editar pessoa" : "Nova pessoa") + '</h2>' +
      '<label>Nome<input id="m-n" maxlength="60" value="' + esc(m.nome) + '"></label><label>WhatsApp<input id="m-t" inputmode="tel" value="' + esc(Ig.maskFone(m.tel)) + '" placeholder="(12) 99999-9999"></label><div class="dupla"><label>Aniversário<input id="m-d" type="date" value="' + esc(m.nasc) + '"></label><label>Função<select id="m-p">' + Ig.PAPEIS.map(function (p) { return '<option' + (p === m.papel ? " selected" : "") + '>' + p + '</option>'; }).join("") + '</select></label></div>' +
      '<label>Observações<textarea id="m-o" rows="2" maxlength="200">' + esc(m.obs) + '</textarea></label><p class="erro" id="erro" role="alert"></p><button class="btn primary block" type="submit">Salvar</button>' + (id ? '<button type="button" class="btn leve perigo block" data-delmem>Excluir pessoa</button>' : '') + '</section></form>';
  }
  function telaFormEve() {
    app.innerHTML = '<form id="fEve" novalidate autocomplete="off"><div class="bar"><button type="button" class="btn" data-cancel>← Cancelar</button></div><section class="bloco"><h2>Novo evento</h2><label>Nome<input id="v-t" maxlength="60" placeholder="Culto, ensaio, reunião"></label><div class="dupla"><label>Data<input id="v-d" type="date" value="' + Ig.hoje() + '"></label><label>Hora<input id="v-h" type="time"></label></div><label>Local<input id="v-l" maxlength="60" placeholder="opcional"></label><p class="erro" id="erro" role="alert"></p><button class="btn primary block" type="submit">Salvar evento</button></section></form>';
  }

  /* ---------- Caixa ---------- */
  function telaCaixa() {
    var c = Ig.caixa(S.yc), l = Ig.lanMes(S.yc), cats = S.tipo === "e" ? Ig.ENT : Ig.SAI, mem = Ig.ordMem(Ig.D().mem);
    app.innerHTML = '<div class="mesnav"><button type="button" class="btn" data-mes="-1" aria-label="Mês anterior">‹</button><b>' + Ig.mesNome(S.yc) + '</b><button type="button" class="btn" data-mes="1"' + (S.yc >= HYM() ? " disabled" : "") + ' aria-label="Próximo mês">›</button></div>' +
      '<section class="cards"><div class="num ok"><b>' + k(c.ent) + '</b><span>entradas</span></div><div class="num"><b>' + k(c.sai) + '</b><span>saídas</span></div><div class="num ' + (c.mes < 0 ? "bad" : "ok") + '"><b>' + k(c.mes) + '</b><span>sobrou no mês</span></div></section>' +
      '<section class="bloco"><div class="linha"><span>Saldo em caixa (tudo)</span><b>' + rs(c.saldo) + '</b></div></section>' +
      '<section class="bloco"><h2>Novo lançamento</h2><div class="seg"><button type="button" data-tipo="e" aria-pressed="' + (S.tipo === "e") + '">Entrada</button><button type="button" data-tipo="s" aria-pressed="' + (S.tipo === "s") + '">Saída</button></div><form id="fLan" novalidate autocomplete="off"><div class="dupla"><label>Tipo<select id="l-c">' + cats.map(function (x) { return '<option>' + x + '</option>'; }).join("") + '</select></label><label>Valor (R$)<input id="l-v" inputmode="decimal"></label></div><div class="dupla"><label>Data<input id="l-d" type="date" value="' + (S.yc === HYM() ? Ig.hoje() : S.yc + "-01") + '"></label><label>Descrição<input id="l-o" maxlength="60" placeholder="opcional"></label></div>' +
      (S.tipo === "e" ? '<label>De quem (opcional)<select id="l-m"><option value="">Não identificar</option>' + mem.map(function (m) { return '<option value="' + m.id + '">' + esc(m.nome) + '</option>'; }).join("") + '</select></label>' : '') + '<p class="erro" id="erro" role="alert"></p><button class="btn block" type="submit">Lançar ' + (S.tipo === "e" ? "entrada" : "saída") + '</button></form></section>' +
      (c.cat.length ? '<section class="bloco"><h2>Entradas por tipo</h2><ul class="its">' + c.cat.map(function (x) { return '<li><span>' + esc(x.c) + '</span><b>' + rs(x.v) + '</b></li>'; }).join("") + '</ul></section>' : '') +
      '<h2 class="sec">Lançamentos de ' + Ig.mesNome(S.yc).split("/")[0] + '</h2>' + (l.length ? '<ul class="its">' + l.map(function (x) { var m = x.mem ? Ig.mem(x.mem) : null; return '<li><span>' + esc(x.cat) + (x.desc ? " · " + esc(x.desc) : "") + '<small>' + Ig.dataBr(x.data).slice(0, 5) + (m ? " · " + esc(m.nome.split(" ")[0]) : "") + '</small></span><b style="color:' + (x.tipo === "e" ? "var(--ok)" : "var(--bad)") + '">' + (x.tipo === "e" ? "+" : "−") + rs(x.valor) + '</b><button type="button" class="x" data-dellan="' + x.id + '" aria-label="Excluir lançamento">×</button></li>'; }).join("") + '</ul>' : '<div class="vazio"><p>Nenhum lançamento neste mês.</p></div>');
  }

  function telaAjustes() {
    var c = Ig.D().cfg;
    app.innerHTML = '<section class="bloco"><h2>Sua igreja</h2><form id="fCfg" autocomplete="off"><label>Nome da igreja<input id="c-n" value="' + esc(c.nome) + '" placeholder="Igreja Vida Nova"></label><label>Seu nome (assina as mensagens)<input id="c-r" value="' + esc(c.resp) + '" placeholder="Pr. Marcos"></label><label>WhatsApp<input id="c-t" inputmode="tel" value="' + esc(Ig.maskFone(c.tel)) + '"></label><button class="btn primary block" type="submit">Salvar</button></form></section>' +
      '<section class="bloco"><h2>Dados</h2><div class="grupo"><button type="button" class="btn" data-demo>Carregar exemplos</button><button type="button" class="btn" data-exp>Baixar cópia</button><label class="btn" tabindex="0">Restaurar cópia<input type="file" id="imp" accept="application/json" hidden></label></div><p class="dica">Os dados ficam só neste aparelho: ninguém mais enxerga, e você decide quem usa o celular. Baixe uma cópia de vez em quando. O app é um controle simples: não emite recibo para imposto de renda nem presta contas oficiais.</p></section>';
  }

  /* ---------- Eventos ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button, a"); if (!b || b.disabled) return; var d = b.dataset;
    if (d.tab) return ir(d.tab);
    if (d.mes) { S.yc = Ig.addMes(S.yc, parseInt(d.mes, 10)); if (S.yc > HYM()) S.yc = HYM(); return pinta(); }
    if (d.tipo) { S.tipo = d.tipo; return pinta(); }
    if (d.novomem !== undefined) { S.form = { t: "mem" }; S.mid = null; pinta(); return topo(); }
    if (d.edmem !== undefined) { S.form = { t: "mem", id: S.mid }; pinta(); return topo(); }
    if (d.novoeve !== undefined) { S.form = { t: "eve" }; pinta(); return topo(); }
    if (d.cancel !== undefined) { S.form = null; return pinta(); }
    if (d.voltar !== undefined) { S.mid = null; return pinta(); }
    if (d.mem) { S.mid = d.mem; pinta(); return topo(); }
    if (d.deleve) { Ig.eveDel(d.deleve); pinta(); return toast("Evento excluído."); }
    if (d.dellan) { Ig.lanDel(d.dellan); pinta(); return toast("Lançamento excluído."); }
    if (d.delmem !== undefined) { var m = Ig.mem(S.form.id); if (confirm("Excluir " + m.nome + "? Não dá para desfazer.")) { Ig.memDel(m.id); S.form = null; S.mid = null; pinta(); toast("Pessoa excluída."); } return; }
    if (d.demo !== undefined) { Ig.demo(); toast("Exemplos carregados."); S.tab = "inicio"; marca("inicio"); S.mid = S.form = null; return pinta(); }
    if (d.exp !== undefined) { var x = document.createElement("a"); x.href = URL.createObjectURL(new Blob([Ig.exportar()], { type: "application/json" })); x.download = "igreja-facil-copia.json"; document.body.appendChild(x); x.click(); setTimeout(function () { URL.revokeObjectURL(x.href); x.remove(); }, 500); }
  });
  document.addEventListener("submit", function (e) {
    e.preventDefault(); var id = e.target.id, er = $("#erro");
    if (id === "fMem") {
      var dd = { nome: $("#m-n").value, tel: $("#m-t").value, nasc: $("#m-d").value, papel: $("#m-p").value, obs: $("#m-o").value }, fid = S.form.id, r = fid ? Ig.memUpd(fid, dd) : Ig.memAdd(dd);
      if (r.erro) { er.textContent = r.erro; return; }
      S.form = null; if (fid) S.mid = fid; else { S.tab = "membros"; marca("membros"); } pinta(); toast("Pessoa salva.");
    } else if (id === "fEve") { var r2 = Ig.eveAdd({ titulo: $("#v-t").value, data: $("#v-d").value, hora: $("#v-h").value, local: $("#v-l").value }); if (r2.erro) { er.textContent = r2.erro; return; } S.form = null; pinta(); toast("Evento salvo."); }
    else if (id === "fLan") { var m = $("#l-m"), r3 = Ig.lanAdd({ tipo: S.tipo, cat: $("#l-c").value, valor: $("#l-v").value, data: $("#l-d").value, desc: $("#l-o").value, mem: m ? m.value : "" }); if (r3.erro) { er.textContent = r3.erro; return; } S.yc = r3.lan.data.slice(0, 7); pinta(); toast("Lançamento salvo."); }
    else if (id === "fCfg") { Ig.cfgSalvar({ nome: $("#c-n").value, resp: $("#c-r").value, tel: $("#c-t").value }); pinta(); toast("Salvo."); }
  });
  document.addEventListener("input", function (e) { var t = e.target; if (t.id === "m-t" || t.id === "c-t") t.value = Ig.maskFone(t.value); });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "imp" && t.files[0]) { var r = new FileReader(); r.onload = function () { try { Ig.importar(r.result); toast("Cópia restaurada."); pinta(); } catch (err) { toast("Arquivo inválido."); } }; r.readAsText(t.files[0]); }
  });
  ir("inicio");
})();
