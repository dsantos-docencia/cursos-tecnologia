
/* autoria.js — todo script copiado ou baixado leva o bloco de autoria no topo; botão ⬇️ Baixar
   © 2026 Prof. Daniel Santos · Grupo Iconne · CC BY-NC-SA 4.0 */
window.LAB_AUTHOR = (function () {
  function course() { return window.COURSE_OS === 'win' ? 'Windows Server na Prática' : 'Linux Server na Prática'; }
  function tok(t) { try { var r = window.LABAPI && LABAPI.repl ? LABAPI.repl(t) : t; return r === t ? '' : r; } catch (e) { return ''; } }
  function isScript(lang, raw) { return (lang === 'sh' || lang === 'ps') && raw.split('\n').filter(function (l) { return l.trim(); }).length >= 3; }
  function lesson(el) {
    var v = el && el.closest ? el.closest('article.view') : null;
    if (!v) return '';
    return ((v.getAttribute('data-n') || '') + ' — ' + (v.getAttribute('data-nav') || '')).replace(/^ — /, '');
  }
  function head(lang, lbl, el) {
    var d = new Date(), bx = tok('{{XX}}'), dom = tok('{{DOM}}');
    var L = [
      '# ==============================================================================',
      '#  ' + course() + ' — ' + lbl,
      lesson(el) ? '#  Lição: ' + lesson(el) : null,
      '#  Autor: Prof. Daniel Santos · Grupo Iconne',
      '#  © 2026 Prof. Daniel Santos · Licença CC BY-NC-SA 4.0',
      '#  (uso educacional; cite o autor; sem fins comerciais; derivados com a mesma licença)',
      bx ? '#  Bancada ' + bx + (dom ? ' · ' + dom : '') + ' · gerado em ' + d.toLocaleString('pt-BR') : '#  Gerado em ' + d.toLocaleString('pt-BR'),
      '#  Antes de alterar qualquer coisa: confira como está e faça backup (o script já faz).',
      '# =============================================================================='
    ];
    return L.filter(function (x) { return x !== null; }).join('\n') + '\n';
  }
  function wrap(text, lang, lbl, el) {
    if (!isScript(lang, text)) return text;
    var m = text.match(/^#!.*\n/);
    return m ? m[0] + head(lang, lbl, el) + text.slice(m[0].length) : head(lang, lbl, el) + text;
  }
  function slug(s) {
    s = (s || 'script').normalize ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s;
    return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'script';
  }
  function download(text, lang, lbl, el) {
    var v = el && el.closest ? el.closest('article.view') : null;
    var name = (v ? slug(v.getAttribute('data-h')) + '-' : '') + slug(lbl.replace(/^(PowerShell|Bash)\s*·\s*/i, '')) + (lang === 'ps' ? '.ps1' : '.sh');
    var body = wrap(text, lang, lbl, el);
    if (lang === 'sh' && !/^#!/.test(body)) body = '#!/usr/bin/env bash\n' + body;
    var blob = new Blob([lang === 'ps' ? '\ufeff' + body.replace(/\n/g, '\r\n') : body + '\n'], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    return name;
  }
  function button(getText, lang, getLbl, el) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'cp dl'; b.textContent = '⬇️ Baixar';
    b.title = 'Baixar como arquivo ' + (lang === 'ps' ? '.ps1' : '.sh') + ' (com o cabeçalho de autoria)';
    b.addEventListener('click', function () {
      var n = download(getText(), lang, getLbl(), el);
      b.textContent = '✓ ' + n.slice(0, 28) + (n.length > 28 ? '…' : ''); setTimeout(function () { b.textContent = '⬇️ Baixar'; }, 2200);
    });
    return b;
  }
  return { isScript: isScript, head: head, wrap: wrap, download: download, button: button };
})();

/* ===== Componentes comuns aos cursos de Windows Server e Linux Server ===== *
 * Animações (modos de placa do VirtualBox, acesso remoto por Rede NAT), painel de
 * serviços, confirmação da senha padrão das contas em lote e checklist interativo.
 * © 2026 Prof. Daniel Santos · Grupo Iconne · CC BY-NC-SA 4.0                                    */
var RNET = (function () {
  var OS = window.COURSE_OS || 'win';                 // 'win' | 'linux'
  function T() { return window.LABAPI ? window.LABAPI.S() : {}; }
  function e(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function q(s, r) { return (r || document).querySelector(s); }
  function qq(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function distro() { return document.documentElement.getAttribute('data-so') || 'none'; }
  function cp(text, btn) {
    if (window.LABAPI && window.LABAPI.copyText) return window.LABAPI.copyText(text, btn);
    try { navigator.clipboard.writeText(text); } catch (x) { /* sem área de transferência */ }
  }

  /* ---------- tela cheia: nativa quando o navegador deixa; senão, sobreposição ---------- */
  function fsBtn(wrap) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ab fs'; b.textContent = '⛶ Tela cheia';
    function sync() { var on = document.fullscreenElement === wrap || wrap.classList.contains('fsx'); b.textContent = on ? '✕ Sair da tela cheia' : '⛶ Tela cheia'; }
    b.addEventListener('click', function () {
      if (document.fullscreenElement === wrap) { document.exitFullscreen(); return; }
      if (wrap.classList.contains('fsx')) { wrap.classList.remove('fsx'); sync(); return; }
      var p = null;
      try { p = wrap.requestFullscreen ? wrap.requestFullscreen() : null; } catch (x) { p = null; }
      if (p && p.catch) p.catch(function () { wrap.classList.add('fsx'); sync(); });
      else if (!p) { wrap.classList.add('fsx'); sync(); }
    });
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && wrap.classList.contains('fsx')) { wrap.classList.remove('fsx'); sync(); } });
    return b;
  }
  /* ---------- tela cheia para TODO diagrama e simulador do curso ----------
     Cada .dg[data-dg] (diagramas animados) e cada [data-fs] (simuladores) ganha uma
     barrinha com "⛶ Tela cheia". Embrulhamos o elemento uma única vez: o conteúdo do
     diagrama é redesenhado quando a bancada muda, mas o embrulho e o botão continuam. */
  function fsTitle(box, el) {
    var s = q('svg[aria-label]', el); if (s) return s.getAttribute('aria-label');
    for (var p = box.previousElementSibling, n = 0; p && n < 4; p = p.previousElementSibling, n++) {
      if (/^H[1-4]$/.test(p.tagName)) return p.textContent.trim();
    }
    return el.getAttribute('data-fs') || (el.matches('.tw, table') ? 'Tabela' : 'Diagrama');
  }
  function fsAll(root) {
    qq('.dg[data-dg], [data-fs], .tw, table', root).forEach(function (el) {
      if (el.closest('.anim')) return;                      // as animações já têm o próprio botão
      if (el.tagName === 'TABLE' && (el.closest('.tw') || el.closest('.fsbox') || el.closest('#nameTbl') || el.closest('.lab'))) return;
      if (el.classList.contains('tw') && el.closest('.fsbox') && el.closest('.fsbox') !== el.parentElement) return;
      var box = el.parentElement;
      if (!box || !box.classList.contains('fsbox')) {
        box = document.createElement('div'); box.className = 'fsbox' + (el.matches('.tw, table') ? ' fstab' : '');
        el.parentNode.insertBefore(box, el); box.appendChild(el);
        var hd = document.createElement('div'); hd.className = 'fshd';
        var tt = document.createElement('span'); tt.className = 'fst'; hd.appendChild(tt);
        hd.appendChild(fsBtn(box)); box.insertBefore(hd, el);
      }
      q('.fst', box).textContent = fsTitle(box, el);       // título mostrado só em tela cheia
      animCtl(box);
    });
  }
  /* animações SVG (pacotes andando nos diagramas) começam PARADAS: o aluno aperta ▶ */
  function animCtl(box) {
    var svgs = qq('svg', box).filter(function (v) { return !v.closest('.story') && v.querySelector('animate, animateMotion, animateTransform'); }); // a história tem controle próprio (▶ Reproduzir / etapas)
    var b = q('.ab.play', box);
    if (!svgs.length) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.className = 'ab play';
      b.addEventListener('click', function () { box._play = !box._play; animCtl(box); });
      var hd = q(box.classList.contains('anim') ? '.ahd' : '.fshd', box);
      hd.insertBefore(b, q('.ab.fs', hd));
    }
    svgs.forEach(function (v) { try { if (box._play) v.unpauseAnimations(); else v.pauseAnimations(); } catch (x) { /* navegador sem SMIL */ } });
    b.textContent = box._play ? '⏸ Pausar animação' : '▶ Animar';
  }

  /* ---------- primitivas SVG ---------- */
  function node(x, y, w, h, cls, l1, l2, l3, id) {
    var s = '<g' + (id ? ' data-n="' + id + '"' : '') + '><rect class="nb ' + (cls || '') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12"/>';
    var L = [l1, l2, l3].filter(function (v) { return v; }), ty = y + h / 2 - (L.length - 1) * 8 + 4;
    L.forEach(function (t, i) { s += '<text x="' + (x + w / 2) + '" y="' + (ty + i * 16) + '" text-anchor="middle" class="' + (i === 0 ? 't1' : (/^[0-9:.\[\]\/ ]+$|:\d|\d+\.\d+\./.test(t) ? 'mono' : 't2')) + '">' + e(t) + '</text>'; });
    return s + '</g>';
  }
  function pth(pts) { return 'M' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L'); }
  function pkt(d, cls, dur, begin) {
    return '<circle r="6" class="' + cls + '"><animateMotion dur="' + dur + 's" begin="' + (begin || 0) + 's" repeatCount="indefinite" path="' + d + '"/></circle>';
  }
  function xmark(x, y) { return '<g><line class="xm" x1="' + (x - 9) + '" y1="' + (y - 9) + '" x2="' + (x + 9) + '" y2="' + (y + 9) + '"/><line class="xm" x1="' + (x + 9) + '" y1="' + (y - 9) + '" x2="' + (x - 9) + '" y2="' + (y + 9) + '"/></g>'; }

  /* =====================================================================
   * 1) Modos de placa de rede do VirtualBox
   * ===================================================================== */
  var MODES = [
    { k: 'nat', n: 'NAT', en: 'NAT', mx: ['+', 'PF', '−', '+', 'PF'],
      what: 'Cada VM ganha um roteador virtual <b>só dela</b> (10.0.2.2) e sai para a internet “disfarçada” com o IP do seu PC. Ninguém de fora inicia conexão com a VM.',
      ip: 'VM 10.0.2.15 · gateway 10.0.2.2 · DNS 10.0.2.3 (o mesmo em todas as VMs — cada uma na sua bolha)',
      use: 'Padrão do VirtualBox: internet para atualizações, sem expor a VM.',
      lab: 'Ponto de partida da placa 1. O redirecionamento de portas existe aqui também (Configurações da VM › Rede › Avançado), mas a regra fica escondida dentro de cada VM.' },
    { k: 'natnet', n: 'Rede NAT', en: 'NAT Network', mx: ['+', 'PF', '+', '+', 'PF'],
      what: 'Um roteador NAT <b>com nome</b>, criado em Ferramentas › Rede, que pode ser compartilhado por várias VMs. As regras de redirecionamento ficam na própria rede, num lugar só.',
      ip: 'Rede 10.0.2.0/24 · gateway 10.0.2.1 · DHCP do VirtualBox · a 1ª VM da rede costuma receber 10.0.2.15',
      use: 'Quando você quer NAT + regras de entrada organizadas e com nome.',
      lab: 'Nosso padrão: <b>uma Rede NAT por VM</b> (“Acesso Remoto SRV01”…), cada uma com a regra da sua VM. Isolada como a NAT simples, mas com a regra visível e nomeada.' },
    { k: 'int', n: 'Rede Interna', en: 'Internal Network', mx: ['−', '−', '+', '−', '−'],
      what: 'Um switch virtual que liga <b>só as VMs</b> com o mesmo nome de rede. Não tem roteador, nem DHCP, nem saída — nem o seu PC participa.',
      ip: 'Você define (ex.: 192.168.X.0/24). Nada vem pronto.',
      use: 'Laboratórios isolados: domínio, DHCP e DNS sem vazar para a rede real.',
      lab: 'Placa 2 (LAN) de todas as VMs: é onde vivem o domínio, o DNS e o DHCP do curso.' },
    { k: 'bridge', n: 'Placa em ponte', en: 'Bridged Adapter', mx: ['+', '+', '+', '+', '+'],
      what: 'A VM “pluga” na mesma rede física do seu PC, como se fosse mais um computador da sala. Recebe IP do DHCP da escola e todos a enxergam.',
      ip: 'IP da rede da escola (ex.: 10.24.87.x), entregue pelo DHCP da escola',
      use: 'Servidor que precisa ser acessado pela rede real (em casa, numa rede sua).',
      lab: '<b>Proibido no laboratório:</b> o seu DHCP, DNS e domínio responderiam aos PCs da escola — dois DHCPs, dois DNS, dois domínios na mesma rede.' },
    { k: 'host', n: 'Somente hospedeiro', en: 'Host-only Adapter', mx: ['+', '+', '+', '−', '−'],
      what: 'Uma rede privada entre as VMs e o <b>seu PC</b> (placa virtual vboxnet/“VirtualBox Host-Only”). Sem internet.',
      ip: '192.168.56.0/24 · seu PC = 192.168.56.1 · DHCP do VirtualBox a partir de .101',
      use: 'Acesso do host às VMs sem internet nem exposição.',
      lab: 'Alternativa válida para o acesso remoto, mas exige mais uma placa em cada VM. Ficamos com a Rede NAT, que já é a placa da internet.' }
  ];
  var FLOWS = [
    { k: 'out', t: 'VM → Internet/LAN', c: 3 }, { k: 'in', t: 'Internet/LAN → VM', c: 4 },
    { k: 'vv', t: 'VM1 ↔ VM2', c: 2 }, { k: 'vh', t: 'VM → Host', c: 0 }, { k: 'hv', t: 'Host → VM', c: 1 }
  ];
  // rotas ortogonais entre as caixas (VM1 = esquerda, VM2 = direita)
  function dd(pts) { return pts.filter(function (p, i) { return i === 0 || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]; }); }
  function rev(a) { return a.slice().reverse(); }
  function hubX(m, per) { return (m === 'nat' || (m === 'natnet' && per)) ? 165 : (m === 'bridge' ? null : 325); }
  function routes(m, per) {
    var hx = hubX(m, per), toHub, hubToNic, R = {};
    if (hx === null) { toHub = [[165, 314]]; hubToNic = [[165, 430], [485, 430], [485, 486]]; }
    else { toHub = hx === 165 ? [[165, 314], [165, 372]] : [[165, 314], [165, 372], [325, 372]]; hubToNic = [[hx, 430], [485, 430], [485, 486]]; }
    var nicOut = [[650, 486], [650, 372], [815, 372], [815, 262]];
    R.out = dd(toHub.concat(hubToNic, nicOut));
    R['in'] = dd([[815, 486], [650, 486]].concat(rev(hubToNic), rev(toHub)));
    R.vv = hx === null ? [[165, 314], [165, 430], [485, 430], [485, 314]] : [[165, 314], [165, 372], [325, 372], [485, 372], [485, 314]];
    R.vh = hx === null ? [[165, 314], [165, 458]] : dd(toHub.concat([[hx, 430], [165, 430], [165, 458]]));
    R.hv = rev(R.vh);
    R.hub = toHub.length - 1;
    return R;
  }
  function stopAt(m, f, R) {   // [k, fração]: o pacote para entre o vértice k e o k+1
    if (f === 'vv') return [2, 0];
    if (m === 'int') return f === 'out' || f === 'vh' ? [R.hub, 0.5] : [1, 0.5];
    if (m === 'host') return f === 'out' ? [R.hub + 1, 0.5] : [1, 0.5];
    if (f === 'in') return [2, 0.5];
    return [1, 0.5];
  }
  function cutK(pts, k, fr) {
    var a = pts[k], b = pts[Math.min(k + 1, pts.length - 1)];
    return pts.slice(0, k + 1).concat(fr ? [[a[0] + (b[0] - a[0]) * fr, a[1] + (b[1] - a[1]) * fr]] : []);
  }
  function drawModes(st) {
    var s = T(), m = st.m, md = MODES.filter(function (x) { return x.k === m; })[0];
    var vn1 = (OS === 'linux' ? (s.SRV1 || 'srv01') : (s.SRV1 || 'srv01')), vn2 = (s.CLI1 || 'fin01');
    var o = '';
    o += '<rect class="nb host" x="22" y="140" width="610" height="400" rx="18"/>';
    o += '<text x="40" y="164" class="t1">💻 Seu PC (hospedeiro) · VirtualBox</text>';
    o += '<text x="40" y="182" class="t3">IP da escola muda (DHCP) — por isso o acesso usa 127.0.0.1</text>';
    o += node(70, 222, 190, 92, 'vm', '🖥️ VM1', vn1, m === 'bridge' ? 'IP da escola' : m === 'host' ? '192.168.56.101' : m === 'int' ? '192.168.X.2 (você define)' : '10.0.2.15');
    o += node(390, 222, 190, 92, 'vm', '🖥️ VM2', vn2, m === 'bridge' ? 'IP da escola' : m === 'host' ? '192.168.56.102' : m === 'int' ? '192.168.X.20' : (m === 'natnet' && !st.per ? '10.0.2.4' : '10.0.2.15'));
    // elemento de rede virtual
    if (m === 'nat') {
      o += node(95, 344, 140, 56, 'vn', 'Roteador NAT', '10.0.2.2 (só da VM1)');
      o += node(415, 344, 140, 56, 'vn', 'Roteador NAT', '10.0.2.2 (só da VM2)');
    } else if (m === 'natnet') {
      if (st.per) { o += node(85, 344, 160, 56, 'vn', 'Acesso Remoto SRV01', '10.0.2.0/24 · gw .1'); o += node(405, 344, 160, 56, 'vn', 'Acesso Remoto FIN01', '10.0.2.0/24 · gw .1'); }
      else o += node(225, 344, 200, 56, 'vn', 'Rede NAT compartilhada', '10.0.2.0/24 · gw 10.0.2.1');
    } else if (m === 'int') o += node(225, 344, 200, 56, 'vn', 'Switch “Rede Interna”', 'nome: ' + (s.LAN || 'LAN-B31'));
    else if (m === 'host') o += node(225, 344, 200, 56, 'vn', 'Switch Host-only', 'host = 192.168.56.1');
    else o += node(225, 344, 200, 56, 'vn dim', '(sem rede virtual)', 'a VM usa a placa física');
    o += node(70, 458, 190, 56, '', '🧑‍💻 Programas do PC', OS === 'linux' ? 'PuTTY · PowerShell ssh' : 'mstsc (RDP)');
    o += node(390, 458, 190, 56, '', '🔌 Placa física', 'rede da escola');
    o += node(705, 182, 220, 80, 'out', '🌐 Internet', 'Windows Update · apt/dnf');
    o += node(705, 344, 220, 56, 'out', '🏫 Switch da escola', 'DHCP · DNS · outros PCs');
    o += node(705, 458, 220, 56, 'out', '💻 PC do colega', '10.24.87.x');
    var under = '<path class="w" d="' + pth([[485, 486], [650, 486], [650, 372], [705, 372]]) + '"/><path class="w" d="M815 344 L815 262"/><path class="w" d="M815 400 L815 458"/>', over = '';
    var R = routes(m, st.per);
    var list = st.f === 'all' ? FLOWS : FLOWS.filter(function (x) { return x.k === st.f; });
    list.forEach(function (fl, i) {
      var v = md.mx[fl.c], pts = R[fl.k];
      if (m === 'natnet' && st.per && fl.k === 'vv') v = '−';
      if (v === 'PF' && st.pf) { var d2 = pth(pts); under += '<path class="fp" d="' + d2 + '"/>'; over += pkt(d2, 'pp', 3.2, i * 0.5); }
      else if (v === '+') { var d = pth(pts); under += '<path class="fy" d="' + d + '"/>'; over += pkt(d, 'py', 3.2, i * 0.5); }
      else { var sp = stopAt(m, fl.k, R), c = cutK(pts, sp[0], sp[1]), d3 = pth(c), e = c[c.length - 1]; under += '<path class="fn" d="' + d3 + '"/>'; over += pkt(d3, 'pn', 2.2, i * 0.4) + xmark(e[0], e[1]); }
    });
    o = under + o + over;
    if (m === 'bridge') o += '<text x="815" y="535" text-anchor="middle" class="t2" style="fill:var(--bad)">⚠️ seu DHCP/DNS/domínio vazariam para a escola</text>';
    return '<svg viewBox="0 128 950 432" role="img" aria-label="Modo ' + e(md.n) + ' do VirtualBox">' + o + '</svg>';
  }
  function initModes(el) {
    var st = { m: el.getAttribute('data-start') || 'natnet', f: 'all', pf: true, per: true };
    el.classList.add('anim');
    el.innerHTML = '<div class="ahd"><h4>🎬 Modos de placa de rede do VirtualBox</h4></div>' +
      '<div class="abt am"></div><div class="abt af" style="margin-top:6px"></div>' +
      '<div class="tg"><label><input type="checkbox" class="tpf" checked> Redirecionamento de portas ligado (NAT/Rede NAT)</label>' +
      '<label><input type="checkbox" class="tper" checked> Rede NAT: uma rede por VM (padrão do curso)</label></div>' +
      '<div class="svgw"></div>' +
      '<div class="alg"><span><i style="background:var(--ok)"></i>passa</span><span><i style="background:var(--warn)"></i>passa só pelo redirecionamento de portas</span><span><i style="background:var(--bad)"></i>bloqueado (✕ onde para)</span></div>' +
      '<div class="ainfo"><div class="acard ainf"></div><div class="acard"><h5>Quem fala com quem (manual do VirtualBox)</h5><table class="amx"></table><div style="font-size:.76rem;color:var(--mut);margin-top:6px">Clique numa linha para ver o modo. “Redir.” = só com regra de redirecionamento de portas.</div></div></div>';
    var hd = q('.ahd', el); hd.appendChild(fsBtn(el));
    var bm = q('.am', el), bf = q('.af', el), sv = q('.svgw', el), inf = q('.ainf', el), mx = q('.amx', el);
    MODES.forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ab'; b.textContent = x.n; b.dataset.k = x.k; bm.appendChild(b); });
    [{ k: 'all', t: 'Todos os fluxos' }].concat(FLOWS).forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ab'; b.textContent = x.t; b.dataset.f = x.k; bf.appendChild(b); });
    var hdr = '<tr><th>Modo</th>' + ['VM→Host', 'Host→VM', 'VM1↔VM2', 'VM→Net/LAN', 'Net/LAN→VM'].map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>';
    function cell(v) { return v === '+' ? '<td class="y">✔</td>' : v === 'PF' ? '<td class="pf">Redir.</td>' : '<td class="n">✕</td>'; }
    function paint() {
      qq('button[data-k]', bm).forEach(function (b) { b.classList.toggle('on', b.dataset.k === st.m); });
      qq('button[data-f]', bf).forEach(function (b) { b.classList.toggle('on', b.dataset.f === st.f); });
      q('.tper', el).parentNode.style.display = st.m === 'natnet' ? '' : 'none';
      q('.tpf', el).parentNode.style.display = (st.m === 'nat' || st.m === 'natnet') ? '' : 'none';
      sv.innerHTML = drawModes(st); animCtl(el);
      var md = MODES.filter(function (x) { return x.k === st.m; })[0];
      inf.innerHTML = '<h5>' + e(md.n) + ' <span style="color:var(--mut);font-weight:400">(' + e(md.en) + ')</span></h5>' +
        '<p style="margin:0 0 6px">' + md.what + '</p><ul><li><b>Endereços:</b> ' + md.ip + '</li><li><b>Quando usar:</b> ' + md.use + '</li><li><b>No nosso laboratório:</b> ' + md.lab + '</li></ul>';
      mx.innerHTML = hdr + MODES.map(function (x) { return '<tr data-k="' + x.k + '"' + (x.k === st.m ? ' class="on"' : '') + '><td>' + e(x.n) + '</td>' + [x.mx[0], x.mx[1], x.mx[2], x.mx[3], x.mx[4]].map(cell).join('') + '</tr>'; }).join('');
    }
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-k],tr[data-k]'); if (b && el.contains(b)) { st.m = b.dataset.k || b.getAttribute('data-k'); el._play = true; paint(); return; }
      var f = ev.target.closest('button[data-f]'); if (f) { st.f = f.dataset.f; paint(); }
    });
    q('.tpf', el).addEventListener('change', function () { st.pf = this.checked; paint(); });
    q('.tper', el).addEventListener('change', function () { st.per = this.checked; paint(); });
    el._paint = paint; paint();
  }

  /* =====================================================================
   * 2) Acesso remoto: host → 127.0.0.1:porta → regra → Rede NAT → VM
   * ===================================================================== */
  function vmList() {
    var s = T(), L = [
      { id: 'SRV01', h: s.SRV1 || 'srv01', port: s.PSRV1 || '20000', svc: OS === 'linux' ? 'ssh' : 'rdp' },
      { id: 'SRV02', h: s.SRV2 || 'srv02', port: s.PSRV2 || '20001', svc: OS === 'linux' ? 'ssh' : 'rdp' },
      { id: 'RH01', h: s.CLI2 || 'rh01', port: s.PCLI2 || '20002', svc: 'rdp' },
      { id: 'FIN01', h: s.CLI1 || 'fin01', port: s.PCLI1 || '20003', svc: 'rdp' }];
    return L;
  }
  var HOPS = ['cli', 'lo', 'rule', 'net', 'vm', 'fw', 'svc'];
  function accessEval(st) {   // devolve {stop: índice do salto que falha, kind}
    if (!st.rule) return { stop: 1, kind: 'norule' };
    if (!st.nic) return { stop: 3, kind: 'nic' };
    if (!st.gip) return { stop: 3, kind: 'gip' };
    if (!st.fw) return { stop: 5, kind: 'fw' };
    if (!st.svc) return { stop: 6, kind: 'svc' };
    return { stop: 7, kind: 'ok' };
  }
  function drawAccess(st) {
    var v = vmList()[st.vm], s = T(), ssh = v.svc === 'ssh', gp = s.GPORT || '30000', gip = s.GIP || '10.0.2.15';
    var d0 = distro();
    var fwName = ssh ? (d0 === 'rocky' ? 'firewalld' : d0 === 'ubuntu' ? 'ufw' : 'ufw/firewalld') : 'do Windows';
    var svcName = ssh ? (d0 === 'rocky' ? 'sshd' : d0 === 'ubuntu' ? 'ssh.socket' : 'sshd') : 'TermService';
    var W = 128, G = 8, X = [], y = 118, H = 104, o = '';
    for (var k = 0; k < 7; k++) X.push(3 + k * (W + G));
    var lab = [
      ['💻 Seu PC', ssh ? 'ssh -p ' + v.port : 'mstsc /v:', ssh ? 'aluno@127.0.0.1' : '127.0.0.1:' + v.port],
      ['🔁 Loopback', st.host === 'lo' ? 'só este PC' : 'todas as placas!', (st.host === 'lo' ? '127.0.0.1:' : '0.0.0.0:') + v.port],
      ['📦 Regra', (ssh ? 'SSH' : 'RDP') + ' - ' + v.id, '→ ' + (st.gip ? gip : '10.0.2.4') + ':' + gp],
      ['🌐 Rede NAT', 'Acesso Remoto', v.id],
      ['🖥️ ' + v.id, 'placa NAT', st.nic ? gip : '(fora da rede)'],
      ['🧱 Firewall', fwName, 'TCP ' + gp + (st.fw ? ' ✔' : ' ✕')],
      ['⚙️ Serviço', svcName, 'escuta :' + (st.svc ? gp : (ssh ? '22' : '3389'))]];
    var r = accessEval(st), failed = st.run && st.step >= r.stop && r.kind !== 'ok';
    o += '<rect x="0" y="92" width="' + (X[3] + W + 4) + '" height="196" rx="14" fill="none" stroke="var(--ac)" stroke-dasharray="6 5"/><text x="8" y="86" class="t3">dentro do seu PC (hospedeiro)</text>';
    o += '<rect x="' + (X[4] - 4) + '" y="92" width="' + (X[6] + W - X[4] + 8) + '" height="196" rx="14" fill="none" stroke="var(--cy)" stroke-dasharray="6 5"/><text x="' + (X[4] + 4) + '" y="86" class="t3">dentro da VM ' + e(v.id) + ' (' + e(v.h) + ')</text>';
    for (var i = 0; i < 6; i++) o += '<path class="w" d="M' + (X[i] + W) + ' ' + (y + H / 2) + ' L' + X[i + 1] + ' ' + (y + H / 2) + '"/>';
    for (i = 0; i < 7; i++) {
      var cls = 'nb' + (i === 0 ? ' vm' : i >= 4 ? ' vn' : '');
      if (st.run && (i < Math.min(st.step, r.stop) || (r.kind === 'ok' && st.step >= 7))) cls += ' hit';
      if (failed && i === r.stop) cls += ' fail';
      o += node(X[i], y, W, H, cls, lab[i][0], lab[i][1], lab[i][2]);
    }
    // trilho do pacote, por baixo das caixas
    var ty = 262, xs = X[0] + W / 2;
    o += '<path class="w" d="M' + xs + ' ' + ty + ' L' + (X[6] + W / 2) + ' ' + ty + '" stroke-dasharray="3 6"/>';
    for (i = 0; i < 7; i++) o += '<path class="w" d="M' + (X[i] + W / 2) + ' ' + (y + H) + ' L' + (X[i] + W / 2) + ' ' + ty + '"/>';
    if (st.run) {
      var last = Math.min(st.step, r.stop, 6), xe = X[last] + W / 2, dd2 = 'M' + xs + ' ' + ty + ' L' + xe + ' ' + ty;
      o += '<path class="' + (failed ? 'fn' : 'fy') + '" d="' + dd2 + '"/>' + pkt(dd2, failed ? 'pn' : 'py', 1.6, 0);
      if (failed) o += xmark(X[r.stop] + W / 2, ty);
    }
    // colega tentando pela rede da escola
    var colOk = st.host === 'any' && r.kind === 'ok', cx = X[1] + W / 2;
    o += node(600, 318, 340, 60, st.host === 'any' ? 'warnb' : '', '💻 PC do colega (rede da escola)', 'mstsc ' + (s.HOSTIP || '10.24.87.22') + ':' + v.port, st.host === 'any' ? 'regra sem IP do hospedeiro: ele entra!' : 'regra em 127.0.0.1: barrado');
    var dcol = 'M600 348 L' + cx + ' 348 L' + cx + ' ' + (ty + 6), dblk = 'M600 348 L' + (cx + 40) + ' 348';
    o += '<path class="' + (colOk ? 'fp' : 'fn') + '" d="' + (st.host === 'any' ? dcol : dblk) + '"/>' + pkt(st.host === 'any' ? dcol : dblk, colOk ? 'pp' : 'pn', 2.4, 0.3);
    if (st.host !== 'any') o += xmark(cx + 34, 348);
    o += '<text x="' + (cx - 60) + '" y="400" class="t3">IP do hospedeiro = 127.0.0.1 → o VirtualBox só aceita conexões que nascem no próprio PC</text>';
    return '<svg viewBox="0 70 950 342" role="img" aria-label="Acesso remoto por Rede NAT">' + o + '</svg>';
  }
  function accessMsg(st) {
    var v = vmList()[st.vm], s = T(), ssh = v.svc === 'ssh', gp = s.GPORT || '30000', r = accessEval(st);
    var cmdHost = ssh ? 'ssh -p ' + v.port + ' aluno@127.0.0.1' : 'mstsc /v:127.0.0.1:' + v.port;
    var rdpErr = 'mstsc: <i>“A Área de Trabalho Remota não pode se conectar ao computador remoto…”</i>';
    var sshReset = 'ssh: <code>kex_exchange_identification: read: Connection reset by peer</code> (ou <i>Connection closed by remote host</i>)';
    var M = {
      norule: ['bad', '<b>Nada escuta em 127.0.0.1:' + v.port + ' no seu PC.</b> ' + (ssh ? 'ssh: <code>connect to host 127.0.0.1 port ' + v.port + ': Connection refused</code>' : rdpErr) + '<br>Confira a regra na Rede NAT “Acesso Remoto ' + v.id + '” (porta do hospedeiro ' + v.port + ') e se a VM está <b>ligada</b> — a porta só abre com a VM em execução.'],
      nic: ['bad', '<b>O VirtualBox aceitou a conexão, mas a VM não está nessa Rede NAT.</b> ' + (ssh ? sshReset : rdpErr) + '<br>Configurações da VM › Rede › Adaptador 1: <b>Rede NAT</b> + nome “Acesso Remoto ' + v.id + '”.'],
      gip: ['bad', '<b>A regra aponta para o IP errado</b> (10.0.2.4, mas a VM está em 10.0.2.15). ' + (ssh ? sshReset : rdpErr) + '<br>Dentro da VM rode <code>' + (OS === 'linux' && ssh ? 'ip -4 -br addr' : 'ipconfig') + '</code> e corrija o “IP do convidado” da regra.'],
      fw: ['bad', '<b>O firewall da VM descarta a entrada na porta ' + gp + '.</b> ' + (ssh ? sshReset : rdpErr) + '<br>' + (ssh ? (distro() === 'rocky' ? '<code>firewall-cmd --permanent --add-port=' + gp + '/tcp</code> + <code>--reload</code>' : '<code>ufw allow ' + gp + '/tcp</code>') : 'Crie as regras de <b>entrada</b> TCP e UDP ' + gp + ' (wf.msc ou <code>New-NetFirewallRule</code>).') + ' Este é o erro que o curso pede para você <b>ver primeiro</b>.'],
      svc: ['bad', '<b>O serviço ainda escuta na porta padrão (' + (ssh ? '22' : '3389') + ').</b> ' + (ssh ? sshReset : rdpErr) + '<br>' + (ssh ? 'Port ' + gp + ' no drop-in do sshd + ' + (distro() === 'ubuntu' ? '<code>systemctl daemon-reload; systemctl restart ssh.socket</code>' : '<code>semanage port</code> e <code>systemctl restart sshd</code>') : 'PortNumber = ' + gp + ' (decimal) no registro + <code>Restart-Service TermService -Force</code> (ou reinício).')],
      ok: ['ok', '<b>Conectou.</b> <code>' + cmdHost + '</code> → ' + (ssh ? 'pede a senha (ou usa a chave) e abre o shell de ' + e(v.h) + '.' : 'tela de credenciais de ' + e(v.h) + '.') + (st.host === 'any' ? '<br>⚠️ Mas a regra está sem IP do hospedeiro: o PC do colega também chega na sua VM pela rede da escola.' : '')]
    };
    var m = M[r.kind];
    var note = (r.kind === 'nic' || r.kind === 'gip' || r.kind === 'fw' || r.kind === 'svc') ? '<br><span style="color:var(--mut)">Repare: <code>Test-NetConnection 127.0.0.1 -Port ' + v.port + '</code> no seu PC costuma dar <b>True</b> mesmo assim — quem atende primeiro é o VirtualBox. O teste que vale é o do cliente (' + (ssh ? 'ssh' : 'mstsc') + ').</span>' : '';
    return '<div class="res ' + (st.host === 'any' && r.kind === 'ok' ? 'warn' : m[0]) + '">' + m[1] + note + '</div>';
  }
  var STEPTXT = [
    '<b class="k">1 · Cliente.</b> Você digita o destino <b>127.0.0.1</b> e a porta do hospedeiro. Não precisa saber o IP do seu PC na escola (que muda).',
    '<b class="k">2 · Loopback.</b> 127.0.0.1 é o “eu mesmo” de todo computador: o pacote não sai pela placa física. O VirtualBox está escutando ali por causa da regra.',
    '<b class="k">3 · Regra de redirecionamento.</b> O motor NAT do VirtualBox aceita a conexão e a recria do lado de dentro: destino = IP do convidado + porta do convidado.',
    '<b class="k">4 · Rede NAT.</b> A conexão entra na rede “Acesso Remoto” da VM. Só chega se a placa da VM estiver ligada <b>nesta</b> rede.',
    '<b class="k">5 · Placa NAT da VM.</b> O IP precisa ser o que está na regra (confira com ipconfig / ip addr depois de trocar para Rede NAT).',
    '<b class="k">6 · Firewall da VM.</b> Porta nova = regra nova de entrada. Sem ela o pacote é descartado em silêncio.',
    '<b class="k">7 · Serviço.</b> O RDP/SSH precisa estar escutando na porta nova. Chegou aqui: conectado.'];
  function initAccess(el) {
    var st = { vm: 0, rule: true, nic: true, gip: true, fw: true, svc: true, host: 'lo', run: true, step: 7 };
    el.classList.add('anim');
    el.innerHTML = '<div class="ahd"><h4>🎬 Acesso remoto: Rede NAT + redirecionamento de portas</h4></div>' +
      '<div class="abt avm"></div>' +
      '<div class="tg"><label><input type="checkbox" data-o="rule" checked> Regra criada na Rede NAT</label>' +
      '<label><input type="checkbox" data-o="nic" checked> Placa 1 da VM em “Rede NAT” certa</label>' +
      '<label><input type="checkbox" data-o="gip" checked> IP do convidado correto</label>' +
      '<label><input type="checkbox" data-o="svc" checked> Serviço na porta nova</label>' +
      '<label><input type="checkbox" data-o="fw" checked> Regra de entrada no firewall da VM</label>' +
      '<label>IP do hospedeiro: <select class="hip"><option value="lo">127.0.0.1 (recomendado)</option><option value="any">em branco (todas as placas)</option></select></label></div>' +
      '<div class="abt"><button type="button" class="ab b1">▶ Testar conexão</button><button type="button" class="ab b2">⏭ Passo a passo</button>' +
      '<button type="button" class="ab b3">🧪 Cenário do “Teste 1” (sem firewall)</button><button type="button" class="ab b4">✅ Tudo certo</button></div>' +
      '<div class="svgw" style="margin-top:8px"></div><div class="stp"></div><div class="rmsg"></div>';
    q('.ahd', el).appendChild(fsBtn(el));
    var bv = q('.avm', el), tm = null;
    function vmb() {
      bv.innerHTML = ''; vmList().forEach(function (v, i) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'ab' + (i === st.vm ? ' on' : ''); b.dataset.v = i;
        b.textContent = v.id + ' · 127.0.0.1:' + v.port + ' → :' + (T().GPORT || '30000') + ' (' + v.svc.toUpperCase() + ')'; bv.appendChild(b);
      });
    }
    function paint() {
      vmb(); q('.svgw', el).innerHTML = drawAccess(st); animCtl(el);
      var r = accessEval(st), i = Math.min(st.step, 7) - 1;
      q('.stp', el).innerHTML = st.step >= 7 || st.step >= r.stop ? '' : (STEPTXT[Math.max(0, i)] || '');
      q('.rmsg', el).innerHTML = (st.step >= r.stop || st.step >= 7) ? accessMsg(st) : '';
    }
    function play() {
      clearInterval(tm); st.run = true; st.step = 0; el._play = true; paint();
      var r = accessEval(st);
      tm = setInterval(function () { st.step++; paint(); if (st.step >= Math.min(r.stop, 7)) clearInterval(tm); }, 650);
    }
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b || !el.contains(b)) return;
      if (b.dataset.v != null) { st.vm = +b.dataset.v; play(); }
      else if (b.classList.contains('b1')) play();
      else if (b.classList.contains('b2')) { clearInterval(tm); var r = accessEval(st); if (st.step >= Math.min(r.stop, 7)) st.step = 0; st.step++; st.run = true; paint(); q('.stp', el).innerHTML = STEPTXT[Math.min(st.step, 7) - 1] || ''; }
      else if (b.classList.contains('b3')) { st.rule = st.nic = st.gip = st.svc = true; st.fw = false; st.host = 'lo'; sync(); play(); }
      else if (b.classList.contains('b4')) { st.rule = st.nic = st.gip = st.svc = st.fw = true; st.host = 'lo'; sync(); play(); }
    });
    function sync() { qq('input[data-o]', el).forEach(function (c) { c.checked = st[c.dataset.o]; }); q('.hip', el).value = st.host; }
    qq('input[data-o]', el).forEach(function (c) { c.addEventListener('change', function () { st[c.dataset.o] = c.checked; play(); }); });
    q('.hip', el).addEventListener('change', function () { st.host = this.value; play(); });
    el._paint = paint; paint();
  }

  /* =====================================================================
   * 3) Serviços: iniciar · status · parar · reiniciar (antes e depois de cada etapa)
   * ===================================================================== */
  var WSVC = {
    TermService: ['Serviços da Área de Trabalho Remota', 'Recebe as conexões RDP.', 'Parar ou reiniciar pelo próprio RDP derruba a sua sessão: faça pelo console da VM, ou reinicie e reconecte.'],
    UmRdpService: ['Redirecionador de Porta do Modo de Usuário dos Serviços de Área de Trabalho Remota', 'Redireciona impressoras/unidades na sessão RDP.', ''],
    MpsSvc: ['Firewall do Windows Defender', 'Aplica as regras de entrada/saída.', 'Nunca pare este serviço: com ele parado o Windows bloqueia o tráfego e quebra o RDP. Para testar, desligue um perfil — não o serviço.'],
    NTDS: ['Serviços de Domínio Active Directory', 'O banco do AD (ntds.dit).', 'Parar o NTDS para também DNS, Kdc, DFSR e outros dependentes (o -Force mostra a lista).'],
    DNS: ['Servidor DNS', 'Responde as zonas do domínio.', ''],
    Netlogon: ['Netlogon', 'Autenticação e registro dos SRV do DC.', ''],
    Kdc: ['Centro de Distribuição de Chaves Kerberos', 'Emite os tíquetes Kerberos.', ''],
    W32Time: ['Horário do Windows', 'Sincroniza a hora (Kerberos tolera 5 min).', ''],
    DFSR: ['Replicação DFS', 'Replica a SYSVOL (GPOs e scripts) entre DCs.', ''],
    ADWS: ['Serviços Web do Active Directory', 'Necessário para os cmdlets *-AD* do PowerShell.', 'Sem ADWS os comandos Get-ADUser/New-ADUser falham com “Unable to contact the server”.'],
    DHCPServer: ['Servidor DHCP', 'Entrega IPs da LAN.', ''],
    LanmanServer: ['Servidor', 'Compartilhamentos SMB (\\\\servidor\\pasta).', 'Parar derruba os compartilhamentos e os mapeamentos dos clientes.'],
    LanmanWorkstation: ['Estação de trabalho', 'Cliente SMB (mapear unidades).', ''],
    gpsvc: ['Cliente de Política de Grupo', 'Aplica as GPOs no computador e no usuário.', 'É protegido: não aceita parar/reiniciar; use gpupdate /force.'],
    Schedule: ['Agendador de Tarefas', 'Executa as tarefas agendadas (como a retenção de backup da L8).', 'Não pode ser parado nem desativado pelo console: ele é essencial ao sistema. Se não estiver “Running”, algo grave aconteceu.'],
    wbengine: ['Serviço do mecanismo de backup em nível de bloco', 'Usado pelo Windows Server Backup (wbadmin).', 'Inicia sob demanda: “Parado” fora de um backup é normal.'],
    VSS: ['Cópia de Sombra de Volume', 'Snapshots consistentes para o backup.', 'Inicia sob demanda.'],
    Dnscache: ['Cliente DNS', 'Cache de nomes do cliente.', 'Protegido: use ipconfig /flushdns em vez de reiniciar.']
  };
  var LSVC = {   // nome lógico → [ubuntu, rocky, descrição, alerta]
    ssh: ['ssh', 'sshd', 'Servidor SSH (acesso remoto).', 'No Ubuntu o SSH é ativado por socket: mudou Port/ListenAddress → systemctl daemon-reload + systemctl restart ssh.socket. Reiniciar o SSH não derruba a sessão atual, mas teste numa 2ª janela antes de sair.'],
    'ssh.socket': ['ssh.socket', '', 'Socket que abre a porta do SSH no Ubuntu.', ''],
    fw: ['ufw', 'firewalld', 'Firewall do host.', 'Antes de ativar/recarregar, confira que a porta do SSH está liberada.'],
    samba: ['samba-ad-dc', 'samba', 'Samba AD DC (LDAP, Kerberos, SMB, DNS interno).', 'Parar o Samba derruba o domínio inteiro (logon, GPO, compartilhamentos).'],
    named: ['named', 'named', 'BIND9 (rota BIND9_DLZ).', 'Só existe na rota BIND9.'],
    kea: ['kea-dhcp4-server', 'kea-dhcp4', 'Servidor DHCP Kea.', ''],
    chrony: ['chrony', 'chronyd', 'Hora (NTP) — o Kerberos tolera 5 min.', ''],
    net: ['systemd-networkd', 'NetworkManager', 'Rede (netplan → networkd / nmcli → NetworkManager).', 'Reiniciar a rede pelo SSH pode derrubar a sessão; prefira netplan apply / nmcli connection up.'],
    backup: ['samba-backup.timer', 'samba-backup.timer', 'Timer do backup diário do AD (L8).', ''],
    sysvol: ['sysvol-sync.timer', 'sysvol-sync.timer', 'Timer da cópia da SYSVOL (L10).', '']
  };
  function svcWin(list) {
    var names = list.join(','), rows = list.map(function (n) {
      var d = WSVC[n] || [n, '', ''];
      return '<tr><td><code>' + e(n) + '</code><br><span style="color:var(--mut)">' + e(d[0]) + '</span></td><td>' + e(d[1]) + (d[2] ? '<br><span class="warnl">⚠️ ' + e(d[2]) + '</span>' : '') + '</td></tr>';
    }).join('');
    var ps = [
      ['Status (antes e depois)', 'Get-Service ' + names + ' | Format-Table Name, DisplayName, Status, StartType -AutoSize'],
      ['Iniciar', list.map(function (n) { return 'Start-Service ' + n; }).join('; ')],
      ['Parar', list.map(function (n) { return 'Stop-Service ' + n + ' -Force'; }).join('; ')],
      ['Reiniciar', list.map(function (n) { return 'Restart-Service ' + n + ' -Force'; }).join('; ')],
      ['Tipo de inicialização', list.map(function (n) { return 'Set-Service ' + n + ' -StartupType Automatic'; }).join('; ')]];
    var cmd = [
      ['Status', list.map(function (n) { return 'sc.exe query ' + n; }).join(' & ')],
      ['Iniciar', list.map(function (n) { return 'net start ' + n; }).join(' & ')],
      ['Parar', list.map(function (n) { return 'net stop ' + n + ' /y'; }).join(' & ')],
      ['Reiniciar', list.map(function (n) { return 'net stop ' + n + ' /y & net start ' + n; }).join(' & ')],
      ['Configuração', list.map(function (n) { return 'sc.exe qc ' + n; }).join(' & ')]];
    var gui = '<ol style="margin:4px 0 0 18px;padding:0;line-height:1.55"><li><b>Win+R › services.msc</b> (ou Gerenciador do Servidor › Ferramentas › Serviços).</li><li>Ordene por <b>Nome</b> e localize: ' + list.map(function (n) { return '<b>' + e((WSVC[n] || [n])[0]) + '</b>'; }).join(', ') + '.</li><li>Coluna <b>Status</b> = estado atual; <b>Tipo de inicialização</b> = como sobe no boot.</li><li>Botão direito › <b>Iniciar / Parar / Reiniciar</b>; Propriedades › aba <b>Dependências</b> mostra o que cai junto.</li></ol>';
    return { tabs: [['PowerShell', ps], ['Prompt (cmd)', cmd], ['Interface gráfica', gui]], rows: rows, names: list };
  }
  function svcLinux(list) {
    var d = distro(), idx = d === 'rocky' ? 1 : 0;
    var units = list.map(function (n) { var x = LSVC[n]; return x ? (x[idx] || '') : n; }).filter(function (u) { return u; });
    if (!units.length) units = list;
    var u = units.join(' ');
    var rows = list.map(function (n) {
      var x = LSVC[n] || [n, n, '', ''];
      return '<tr><td><code class="ub">' + e(x[0] || '—') + '</code><code class="rk">' + e(x[1] || '—') + '</code><code class="sonone">' + e(x[0] + (x[1] && x[1] !== x[0] ? ' / ' + x[1] : '')) + '</code></td><td>' + e(x[2]) + (x[3] ? '<br><span class="warnl">⚠️ ' + e(x[3]) + '</span>' : '') + '</td></tr>';
    }).join('');
    var sh = [
      ['Status (antes e depois)', 'systemctl is-active ' + u + '; systemctl is-enabled ' + u],
      ['Status detalhado', units.map(function (x) { return 'systemctl status ' + x + ' --no-pager -l'; }).join('; ')],
      ['Iniciar', 'systemctl start ' + u],
      ['Parar', 'systemctl stop ' + u],
      ['Reiniciar', 'systemctl restart ' + u],
      ['Ligar no boot', 'systemctl enable --now ' + u],
      ['Log', units.map(function (x) { return 'journalctl -u ' + x + ' -n 30 --no-pager'; }).join('; ')]];
    var rk = list.map(function (n) { var x = LSVC[n]; return x ? (x[1] || '') : n; }).filter(function (u) { return u; }).join(' ');
    var note = '<div class="note">Os nomes mudam entre as distros' + (d === 'none' ? ': os comandos acima usam os do <b>Ubuntu</b>; no <b>Rocky</b> troque por <code>' + e(rk) + '</code> (escolha a sua distro no Início e o quadro se ajusta)' : '') + '. <code>systemctl list-units --type=service --state=running</code> lista tudo o que está rodando; <code>ss -tlnup</code> mostra as portas abertas e o processo dono de cada uma.</div>';
    return { tabs: [['Bash (' + (d === 'rocky' ? 'Rocky' : 'Ubuntu') + ')', sh]], rows: rows, note: note, names: units };
  }
  function renderSvc(el) {
    var list = (el.getAttribute('data-svc') || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    if (!list.length) return;
    var open = el.open, cur = el._tab || 0;
    var R = OS === 'linux' ? svcLinux(list) : svcWin(list);
    var chips = R.names.map(function (n) { return '<span class="chip">' + e(n) + '</span>'; }).join('');
    var h = '<summary><b>⚙️ Serviços desta etapa</b>' + chips + '<span class="more">status antes/depois · iniciar · parar · reiniciar ▾</span></summary><div class="svb">';
    h += '<table><tr><th>Serviço</th><th>Para que serve</th></tr>' + R.rows + '</table>';
    h += '<div class="svtabs">' + R.tabs.map(function (t, i) { return '<button type="button" data-i="' + i + '"' + (i === cur ? ' class="on"' : '') + '>' + e(t[0]) + '</button>'; }).join('') + '</div>';
    R.tabs.forEach(function (t, i) {
      h += '<div class="svp" data-i="' + i + '"' + (i === cur ? '' : ' hidden') + '>';
      if (typeof t[1] === 'string') h += t[1];
      else t[1].forEach(function (c) { h += '<div class="ln2"><span style="min-width:9.5em;font-weight:600;font-size:.78rem;padding-top:6px">' + e(c[0]) + '</span><pre>' + e(c[1]) + '</pre><button type="button" class="svcp">Copiar</button></div>'; });
      h += '</div>';
    });
    h += '<div class="note">💡 Rode o <b>status</b> antes de começar a etapa e de novo no fim: compare as duas saídas.</div>' + (R.note || '') + '</div>';
    el.innerHTML = h; el.open = open;
  }
  function initSvc(el) {
    if (el._svc) return; el._svc = 1;
    el.classList.add('svcw');
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('.svtabs button'); if (b) { el._tab = +b.dataset.i; renderSvc(el); el.open = true; return; }
      var c = ev.target.closest('.svcp'); if (c) { var pre = c.parentNode.querySelector('pre'); cp(pre.textContent, c); }
    });
    renderSvc(el);
  }

  /* =====================================================================
   * 4) Confirmação: senha padrão das contas criadas em lote
   * ===================================================================== */
  function confirmBatch(go) {
    var s = T(), pw = s.PWDEF || 'Mudar@2026';
    if (confirmBatch.ok) { go(); return; }
    var m = document.createElement('div'); m.className = 'lcm';
    m.innerHTML = '<div class="box" role="dialog" aria-modal="true" aria-labelledby="lcmT"><h4 id="lcmT">🔑 Senha padrão das contas criadas em lote</h4>' +
      '<p style="margin:0 0 4px">Este bloco cria os <b>10 usuários do laboratório</b> com a senha inicial:</p><span class="pw">' + e(pw) + '</span>' +
      '<ul><li>Vale <b>só</b> para essas contas criadas em lote — a senha do Administrador e as senhas de recuperação continuam sendo digitadas.</li>' +
      '<li>Cada usuário é <b>obrigado a trocar no 1º logon</b> (' + (OS === 'linux' ? '<code>--must-change-at-next-login</code>' : '<code>-ChangePasswordAtLogon $true</code>') + ').</li>' +
      '<li>Ela aparece no comentário do script e nesta janela — <b>nunca</b> use senha conhecida fora do laboratório.</li></ul>' +
      '<label><input type="checkbox" class="ck"> Estou ciente de que a senha inicial é <b>' + e(pw) + '</b> e de que cada usuário vai trocá-la no primeiro logon.</label>' +
      '<div class="bt"><button type="button" class="no">Cancelar</button><button type="button" class="go" disabled>Copiar o bloco</button></div></div>';
    document.body.appendChild(m);
    var ck = q('.ck', m), g = q('.go', m);
    ck.addEventListener('change', function () { g.disabled = !ck.checked; });
    function close() { m.remove(); }
    q('.no', m).addEventListener('click', close);
    m.addEventListener('click', function (ev) { if (ev.target === m) close(); });
    g.addEventListener('click', function () { confirmBatch.ok = true; close(); go(); });
    ck.focus();
  }

  /* =====================================================================
   * 5) Checklist interativo (salvo neste navegador)
   * ===================================================================== */
  function initChecklist(ul) {
    if (ul._ck) return; ul._ck = 1;
    var key = (window.COURSE_KEY || 'lab') + '.ck.' + (ul.getAttribute('data-ck') || 'x'), st = {};
    try { st = JSON.parse(localStorage.getItem(key) || '{}'); } catch (x) { st = {}; }
    var bar = document.createElement('div'); bar.className = 'cklbar';
    bar.innerHTML = '<span class="cnt"></span><span class="bar"><i></i></span><button type="button" class="ab rst" style="font:600 .76rem var(--sans);padding:4px 9px;border-radius:8px;border:1px solid var(--line2);background:var(--panel2);color:var(--tx);cursor:pointer">Limpar</button>';
    ul.parentNode.insertBefore(bar, ul);
    function sync() {
      var all = qq('li', ul), n = 0;
      all.forEach(function (li, i) { var c = q('input', li), on = !!st[i]; c.checked = on; li.classList.toggle('done', on); if (on) n++; });
      q('.cnt', bar).textContent = n + ' de ' + all.length + ' itens';
      q('.bar i', bar).style.width = (all.length ? Math.round(100 * n / all.length) : 0) + '%';
    }
    qq('li', ul).forEach(function (li, i) {
      var c = document.createElement('input'); c.type = 'checkbox'; c.setAttribute('aria-label', 'Concluído'); li.insertBefore(c, li.firstChild);
      c.addEventListener('change', function () { st[i] = c.checked; try { localStorage.setItem(key, JSON.stringify(st)); } catch (x) { /* sem armazenamento */ } sync(); });
    });
    q('.rst', bar).addEventListener('click', function () { st = {}; try { localStorage.removeItem(key); } catch (x) { /* idem */ } sync(); });
    sync();
  }

  // diagramas SVG estáticos com dados da bancada: <svg class="tksvg"> guarda o texto original e troca os {{TOKENS}}
  function tokSvg(root) {
    var R = window.LABAPI && window.LABAPI.repl;
    if (R) qq('svg.tksvg text, svg.tksvg tspan', root).forEach(function (t) {
      if (t.children.length) return;
      if (t.getAttribute('data-t') == null) t.setAttribute('data-t', t.textContent);
      t.textContent = R(t.getAttribute('data-t'));
    });
  }
  function render() {
    qq('.anim').forEach(function (a) { if (a._paint) a._paint(); });
    qq('details[data-svc]').forEach(renderSvc);
    fsAll();                                           // diagramas redesenhados mantêm o botão e o título
    if (window.STORY) STORY.render();                  // roteiros animados: nomes da bancada atualizados
    tokSvg();
  }
  function hydrate(root) {
    qq('[data-anim="modos"]', root).forEach(function (el) { if (!el._an) { el._an = 1; initModes(el); } });
    qq('[data-anim="acesso"]', root).forEach(function (el) { if (!el._an) { el._an = 1; initAccess(el); } });
    qq('details[data-svc]', root).forEach(initSvc);
    qq('ul.ckl', root).forEach(initChecklist);
    fsAll(root);
    tokSvg(root);
  }
  function init() {
    hydrate(document);
    new MutationObserver(function () { render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-so'] });
  }
  return { init: init, hydrate: hydrate, render: render, confirmBatch: confirmBatch };
})();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { RNET.init(); }); else RNET.init();

/* ===== Visão "🖥️ Terminal" — componente comum aos cursos de Windows Server e Linux Server =====
 * Mostra cada bloco de código como ele aparece no terminal de verdade: janela, prompt com
 * usuário@servidor, linhas de continuação (">" no Bash, ">>" no PowerShell) do jeito que o
 * shell mostra quando você cola o bloco, comentários apagados e um ▶ que "digita" o bloco.
 * Ubuntu: prompt verde/azul em fundo berinjela · Rocky: [root@host ~]# · PowerShell: fundo azul.
 * Preferência global (vale para o curso inteiro): html[data-view="term"].
 * © 2026 Prof. Daniel Santos · Grupo Iconne · CC BY-NC-SA 4.0                                  */
var TERM = (function () {
  'use strict';
  var KEY = 'lab.view', VIEW = 'code';
  try { VIEW = localStorage.getItem(KEY) === 'term' ? 'term' : 'code'; } catch (e) {}
  function q(s, r) { return (r || document).querySelector(s); }
  function qq(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function repl(t) { return window.LABAPI && LABAPI.repl ? LABAPI.repl(t) : t; }
  function isWin() { return window.COURSE_OS === 'win'; }

  /* ---------- quem é o prompt: lido do rótulo do bloco ("Bash · srv01-daniel · …") ---------- */
  function ctx(lbl, lang, box) {
    var L = repl(lbl || ''), parts = L.split('·').map(function (s) { return s.trim(); });
    var where = parts[1] || '', host = '', pc = /seu PC|no PC|PC do aluno|host\b/i.test(where) || /seu PC/i.test(L);
    var m = where.match(/\b([a-z][a-z0-9]*\d+[a-z0-9]*-[a-z0-9-]+)\b/i) || L.match(/\b((?:srv|fil|fin|rh|cli|srvfil|filcli)\d+[a-z0-9]*-[a-z0-9-]+)\b/i);
    if (m) host = m[1];
    var ps = lang === 'ps', cmd = lang === 'cmd' || /^(Prompt|cmd)\b/i.test(parts[0] || '');
    var distro = box && box.closest && box.closest('.ub') ? 'ub' : box && box.closest && box.closest('.rk') ? 'rk' :
      (document.documentElement.getAttribute('data-so') === 'rocky' ? 'rk' : 'ub');
    var user = /\(aluno\)|como aluno|\baluno@/i.test(L) ? 'aluno' : 'root';
    if (ps || cmd) {
      var wuser = pc ? 'aluno' : 'Administrator';
      return { kind: cmd ? 'cmd' : 'ps', title: (pc ? '' : 'Administrador: ') + (cmd ? 'Prompt de Comando' : 'Windows PowerShell') + (host ? ' — ' + host : pc ? ' — seu PC' : ''),
        p1: cmd ? 'C:\\Users\\' + wuser + '>' : 'PS C:\\Users\\' + wuser + '>', p2: cmd ? '' : '>>' };
    }
    if (/^Alpine\b/.test(parts[0] || '')) { var ah = (where.match(/^([\w.-]+)/) || [0, 'rtr'])[1]; return { kind: 'rk', title: 'root@' + ah + ' (Alpine)', p1: ah + ':~#', p2: '>' }; }
    if (pc && !host) return { kind: 'ps', title: 'Windows PowerShell — seu PC', p1: 'PS C:\\Users\\aluno>', p2: '>>' };
    host = host || (isWin() ? 'servidor' : 'srv01');
    var sym = user === 'root' ? '#' : '$';
    return distro === 'rk'
      ? { kind: 'rk', title: user + '@' + host + ':~', p1: '[' + user + '@' + host + ' ~]' + sym, p2: '>' }
      : { kind: 'ub', title: user + '@' + host + ': ~', p1: user + '@' + host + ':~' + sym, p2: '>', u: user + '@' + host, path: '~', sym: sym };
  }

  /* ---------- quais linhas são comando novo e quais são continuação ---------- */
  function linesSh(text) {
    // pilha de construções abertas: p = ( · b = { · k = if/for/while · c = case (o ")" do padrão do case não fecha nada)
    var out = [], hd = null, hdTrim = false, st = [], cont = false, quote = null;
    function popTo(m) { var k = st.lastIndexOf(m); if (k >= 0) st.length = k; }
    text.split('\n').forEach(function (l) {
      if (hd) { out.push({ t: l, c: true }); if ((hdTrim ? l.replace(/^\t+/, '') : l) === hd) hd = null; return; }
      var startCont = cont || st.length > 0 || quote;
      if (!l.trim()) { if (startCont) out.push({ t: '', c: true }); return; }
      out.push({ t: l, c: !!startCont });
      var i = 0, word = '', atCmd = !quote, n = l.length, comment = false;
      function flushWord() {
        if (!word) return;
        if (atCmd) {
          if (/^(if|for|while|until|select)$/.test(word)) st.push('k');
          else if (word === 'case') st.push('c');
          else if (/^(fi|done)$/.test(word)) popTo('k');
          else if (word === 'esac') popTo('c');
          atCmd = /^(then|do|else|elif|if|while|until|!|time)$/.test(word);
        }
        word = '';
      }
      for (; i < n; i++) {
        var ch = l[i];
        if (quote) { if (ch === '\\' && quote === '"') { i++; continue; } if (ch === quote) quote = null; continue; }
        if (ch === "'" || ch === '"') { quote = ch; word += 'x'; continue; }
        if (ch === '\\') { i++; word += 'x'; continue; }
        if (ch === '#' && !word && (i === 0 || /\s|;|\(/.test(l[i - 1]))) { comment = true; break; }
        if (ch === '(') { flushWord(); st.push('p'); atCmd = true; continue; }
        if (ch === '{' && (l[i + 1] === undefined || /[\s;]/.test(l[i + 1])) && !word) { flushWord(); st.push('b'); atCmd = true; continue; }
        if (ch === ')') { flushWord(); if (st[st.length - 1] === 'p') st.pop(); continue; }
        if (ch === '}' && !word && (i + 1 >= n || /[\s;)|&]/.test(l[i + 1]))) { flushWord(); if (st[st.length - 1] === 'b') st.pop(); continue; }
        if (ch === ';' || ch === '|' || ch === '&') { flushWord(); atCmd = true; continue; }
        if (/\s/.test(ch)) { flushWord(); continue; }
        if (ch === '$' && (l[i + 1] === '{' || l[i + 1] === '(')) {   // ${…} e $(…) ficam na mesma palavra
          var o = l[i + 1], c = o === '{' ? '}' : ')', d = 0, k2 = i + 1;
          for (; k2 < n; k2++) { if (l[k2] === o) d++; else if (l[k2] === c && --d === 0) break; }
          if (k2 < n) { word += l.slice(i, k2 + 1); i = k2; continue; }
          st.push('p'); i++; continue;
        }
        if (ch === '<' && l[i + 1] === '<' && l[i + 2] !== '<') {
          var m = l.slice(i).match(/^<<(-?)\s*(['"]?)([A-Za-z_]\w*)\2/);
          if (m) { hd = m[3]; hdTrim = !!m[1]; i += m[0].length - 1; continue; }
        }
        word += ch;
      }
      flushWord();
      var tl = comment ? '' : l.replace(/\s+$/, '');
      cont = !quote && /(\\|\|\||&&|\|)$/.test(tl);
    });
    return out;
  }
  function linesPs(text) {
    var out = [], depth = 0, here = null, cont = false, quote = null;
    text.split('\n').forEach(function (l) {
      if (here) { out.push({ t: l, c: true }); if (new RegExp('^' + here + '@').test(l)) here = null; return; }
      var startCont = cont || depth > 0 || quote;
      if (!l.trim()) { if (startCont) out.push({ t: '', c: true }); return; }
      out.push({ t: l, c: !!startCont });
      for (var i = 0; i < l.length; i++) {
        var ch = l[i];
        if (quote) { if (ch === '`') { i++; continue; } if (ch === quote) quote = null; continue; }
        if (ch === '@' && (l[i + 1] === '"' || l[i + 1] === "'") && i + 2 >= l.replace(/\s+$/, '').length) { here = l[i + 1] === '"' ? '"' : "'"; break; }
        if (ch === '"' || ch === "'") { quote = ch; continue; }
        if (ch === '#') break;
        if (ch === '(' || ch === '{' || ch === '[') depth++;
        if (ch === ')' || ch === '}' || ch === ']') depth = Math.max(0, depth - 1);
      }
      var tl = l.replace(/\s+#.*$/, '').replace(/\s+$/, '');
      cont = !quote && /[`|,]$/.test(tl);
    });
    return out;
  }

  /* ---------- uma linha de texto já com o realce discreto do terminal ---------- */
  function paint(line, kind) {
    var t = esc(line);
    // comentário: só quando o # começa a palavra e está fora de aspas (aproximação suficiente)
    var q = null, k = -1;
    for (var i = 0; i < line.length; i++) {
      var c = line[i];
      if (q) { if (c === q) q = null; continue; }
      if (c === '"' || c === "'") { q = c; continue; }
      if (c === '#' && (i === 0 || /\s/.test(line[i - 1])) && !(kind !== 'ps' && line[i - 1] === '$')) { k = i; break; }
    }
    if (k >= 0) return esc(line.slice(0, k)) + '<span class="tcm">' + esc(line.slice(k)) + '</span>';
    return t;
  }
  function prompt(cx, cont) {
    if (cont) return cx.p2 ? '<span class="tp tp2">' + esc(cx.p2) + '</span> ' : '';
    if (cx.kind === 'ub') return '<span class="tp"><span class="tu">' + esc(cx.u) + '</span>:<span class="tpath">' + esc(cx.path) + '</span>' + cx.sym + '</span> ';
    return '<span class="tp">' + esc(cx.p1) + '</span> ';
  }
  function build(text, lang, lbl, box, outs) {
    var cx = ctx(lbl, lang, box), L = (cx.kind === 'ps' ? linesPs : cx.kind === 'cmd' ? function (t) { return t.split('\n').filter(function (x) { return x.trim(); }).map(function (x) { return { t: x, c: false }; }); } : linesSh)(text.replace(/\s+$/, ''));
    // até o "sudo -i" quem digita é o aluno (prompt com $); depois, root (#)
    var su = -1; L.forEach(function (x, j) { if (su < 0 && !x.c && /^\s*sudo\s+(-i|su\b|-s\b)/.test(x.t)) su = j; });
    var cu = su >= 0 && (cx.kind === 'ub' || cx.kind === 'rk') ? JSON.parse(JSON.stringify(cx)) : null;
    if (cu) { if (cu.u) cu.u = 'aluno' + cu.u.slice(cu.u.indexOf('@')); cu.sym = '$'; cu.p1 = cu.p1.replace('root@', 'aluno@').replace(/#$/, '$'); }
    var body = L.map(function (x, j) { return '<div class="tl' + (x.c ? ' tcn' : '') + '">' + prompt(cu && j <= su ? cu : cx, x.c) + '<span class="tcode">' + paint(x.t, cx.kind) + '</span></div>'; }).join('');
    (outs || []).forEach(function (o) { body += '<div class="tl tout">' + esc(o) + '</div>'; });
    body += '<div class="tl tlast">' + prompt(cx, false) + '<span class="tcur"></span></div>';
    return '<div class="xterm t-' + cx.kind + '"><div class="tbar"><span class="tdots" aria-hidden="true"><i></i><i></i><i></i></span><span class="ttl">' + esc(cx.title) + '</span>' +
      '<button type="button" class="tplay" title="Ver o bloco sendo digitado">▶ Reproduzir</button></div><div class="tbody" role="img" aria-label="Bloco como aparece no terminal">' + body + '</div></div>';
  }

  /* ---------- ▶ reproduzir: digita o bloco ---------- */
  function play(term, btn) {
    if (term._timer) { clearTimeout(term._timer); term._timer = null; qq('.tl', term).forEach(function (l) { l.hidden = false; var x = q('.tcode', l); if (x && x._full != null) { x.innerHTML = x._full; x._full = null; } }); btn.textContent = '▶ Reproduzir'; return; }
    var ls = qq('.tl', term); ls.forEach(function (l) { l.hidden = true; });
    btn.textContent = '⏹ Parar'; var li = 0;
    function next() {
      if (li >= ls.length) { term._timer = null; btn.textContent = '▶ Reproduzir'; return; }
      var l = ls[li++]; l.hidden = false;
      var x = q('.tcode', l);
      if (!x || l.classList.contains('tout')) { term._timer = setTimeout(next, 120); return; }
      x._full = x.innerHTML; var txt = x.textContent, k = 0; x.textContent = '';
      (function type() {
        k += Math.max(1, Math.round(txt.length / 40));
        if (k >= txt.length) { x.innerHTML = x._full; x._full = null; term._timer = setTimeout(next, l.classList.contains('tcn') ? 40 : 220); return; }
        x.textContent = txt.slice(0, k); term._timer = setTimeout(type, 18);
      })();
    }
    next();
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.tplay'); if (!b) return;
    play(b.closest('.xterm'), b);
  });

  /* ---------- blocos de código (.cb): janela de terminal ao lado do <pre> ---------- */
  var BOX = [];
  function langOf(box) {
    var pre = q('pre', box), code = pre && (q('code', pre) || pre), cl = code ? code.className + ' ' + pre.className + ' ' + box.className : '';
    if (/^Alpine\b/.test(pre.getAttribute('data-l') || '')) return 'sh';
    if (/\bconf\b|cb-conf|\bplain\b|cb-plain/.test(cl) && !/prompt|cmd/i.test(pre.getAttribute('data-l') || '')) return null;
    return /\bps\b|cb-ps/.test(cl) || (isWin() && !/\bsh\b|cb-sh/.test(cl)) ? 'ps' : /prompt|cmd/i.test(pre.getAttribute('data-l') || '') ? 'cmd' : 'sh';
  }
  function draw(it) {
    var code = q('code', it.pre) || it.pre;
    it.holder.innerHTML = build(code.textContent, it.lang, it.pre.getAttribute('data-l') || '', it.box);
    it.dirty = false;
  }
  function viewBtn() {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'tvw';
    b.addEventListener('click', function () { setView(VIEW === 'term' ? 'code' : 'term', b); });
    return b;
  }
  function init(root) {
    qq('.cb', root).forEach(function (box) {
      if (box._term || box.closest('.xterm')) return;
      var lang = langOf(box), pre = q(':scope > pre', box);
      if (!lang || !pre) return;
      var label = pre.getAttribute('data-l') || '';
      if (/^(Arquivo|YAML|INI|JSON|XML|Texto|Exemplo|HTML)\b/i.test(label)) return;
      box._term = 1; box.classList.add('has-term');
      var holder = document.createElement('div'); holder.className = 'termh';
      box.appendChild(holder);
      var h = q('.cbh', box), cp = h && (q(':scope > .cbtns', h) || q(':scope > .cp', h));
      if (h) h.insertBefore(viewBtn(), cp || null);
      var it = { box: box, pre: pre, lang: lang, holder: holder, dirty: true };
      // números de linha (a lib.sh aponta "erro na linha N do bloco"): só na visão de código, fora do texto copiado
      if (lang !== 'cmd') {
        var nl = ((q('code', pre) || pre).textContent.replace(/\n$/, '').match(/\n/g) || []).length + 1;
        if (nl >= 4) {
          var g = document.createElement('span'); g.className = 'lnum'; g.setAttribute('aria-hidden', 'true');
          var t = ''; for (var k = 1; k <= nl; k++) t += k + '\n'; g.textContent = t;
          pre.insertBefore(g, pre.firstChild); box.classList.add('has-ln');
        }
      }
      BOX.push(it);
      if (window.MutationObserver) new MutationObserver(function () { it.dirty = true; if (VIEW === 'term') schedule(); }).observe(q('code', pre) || pre, { childList: true, characterData: true, subtree: true });
    });
    qq('.viewpick', root).forEach(function (d) {
      if (d.childElementCount) return;
      d.innerHTML = '<button type="button" data-v="code">▦ Código</button><button type="button" data-v="term">🖥️ Terminal</button>';
      qq('button', d).forEach(function (b) { b.addEventListener('click', function () { setView(b.getAttribute('data-v'), d); }); });
    });
    apply();
  }
  var T = null;
  function schedule() { if (T) return; T = setTimeout(function () { T = null; refresh(); }, 60); }
  function refresh() { if (VIEW !== 'term') return; BOX.forEach(function (it) { if (it.dirty || !it.holder.firstChild) draw(it); }); }
  function apply() {
    document.documentElement.setAttribute('data-view', VIEW);
    qq('.tvw').forEach(function (b) { b.textContent = VIEW === 'term' ? '▦ Ver como código' : '🖥️ Ver no terminal'; b.setAttribute('aria-pressed', String(VIEW === 'term')); });
    qq('.viewpick button, .viewsw button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === VIEW)); });
    refresh();
  }
  function setView(v, anchor) {
    var keep = (window.LABAPI && LABAPI.keep && anchor) ? LABAPI.keep : function (el, fn) { fn(); };
    keep(anchor, function () {
      VIEW = v; try { localStorage.setItem(KEY, v); } catch (e) {}
      apply(); if (window.STEPS && STEPS.render) STEPS.render();
    });
  }
  function switcher() {
    var d = document.createElement('div'); d.className = 'viewsw'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Como exibir os comandos');
    d.innerHTML = '<button type="button" data-v="code">▦ Código</button><button type="button" data-v="term">🖥️ Terminal</button>';
    qq('button', d).forEach(function (b) { b.addEventListener('click', function () { setView(b.getAttribute('data-v'), d); }); });
    return d;
  }
  // re-desenha quando a distro (Ubuntu/Rocky) muda: o prompt é outro
  if (window.MutationObserver) new MutationObserver(function () { BOX.forEach(function (it) { it.dirty = true; }); schedule(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-so'] });
  return { init: init, build: build, view: function () { return VIEW; }, setView: setView, switcher: switcher, apply: apply };
})();

/* ===== Modo "Passo a passo" — componente comum aos cursos de Windows Server e Linux Server =====
 * Cada bloco de script pode ter, logo depois dele, uma versão em passos:
 *   <script type="text/x-steps"> … <\/script>
 * Formato (uma instrução por linha):
 *   ## Título do passo          abre um passo novo
 *   # texto                     explicação (aceita `código` e **negrito**)
 *   comando                     linhas sem prefixo = o comando a digitar (pode ter várias linhas)
 *   @ -Parametro | explicação   tabela de parâmetros/argumentos
 *   => texto                    resultado esperado
 *   ! texto                     cuidado / atenção
 *   [ub] [rk] [int] [bind]      no começo da linha: vale só para Ubuntu, Rocky, DNS interno ou BIND9
 *   \linha                      força a linha a ser comando (se ela começar com # @ ! ou =>)
 * O aluno escolhe, por bloco ou no Início, entre "📜 Script completo" e "👣 Passo a passo";
 * a escolha vale para o curso inteiro e fica salva no navegador.
 * © 2026 Prof. Daniel Santos · Grupo Iconne · CC BY-NC-SA 4.0                              */
var STEPS = (function () {
  var KEY = (window.COURSE_KEY || 'lab');
  var LIST = [];
  function q(s, r) { return (r || document).querySelector(s); }
  function qq(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function api() { return window.LABAPI || {}; }
  function repl(t) { return api().repl ? api().repl(t) : t; }
  function get(k, d) { try { var v = localStorage.getItem(KEY + '.' + k); return v == null ? d : JSON.parse(v); } catch (x) { return d; } }
  function put(k, v) { try { localStorage.setItem(KEY + '.' + k, JSON.stringify(v)); } catch (x) { /* sem armazenamento: vale só nesta visita */ } }
  var MODE = get('mode', 'script');               // 'script' | 'steps'
  var DONE = get('stepsdone', {});

  /* ---------- leitura do formato ---------- */
  var COND = { ub: 'ub', rk: 'rk', 'int': 'dint', bind: 'dbind' };
  function parse(src) {
    var steps = [], cur = null;
    String(src).replace(/\r/g, '').split('\n').forEach(function (line) {
      var cond = '', m = /^\s*\[(ub|rk|int|bind)\]\s?/.exec(line);
      if (m) { cond = COND[m[1]]; line = line.slice(m[0].length); }
      var t = line.replace(/\s+$/, '');
      if (/^\s*##\s/.test(t)) { cur = { title: t.replace(/^\s*##\s+/, ''), cond: cond, items: [] }; steps.push(cur); return; }
      if (!cur) {
        if (!t.trim()) return;
        if (/^\s*#(\s|$)/.test(t)) { (steps.intro || (steps.intro = [])).push({ v: t.replace(/^\s*#\s?/, ''), cond: cond }); return; }
        cur = { title: '', cond: '', items: [] }; steps.push(cur);
      }
      var k, v;
      if (/^\s*\\/.test(t)) { k = 'cmd'; v = t.replace(/^\s*\\/, ''); }
      else if (/^\s*=>\s?/.test(t)) { k = 'exp'; v = t.replace(/^\s*=>\s?/, ''); }
      else if (/^\s*@\s/.test(t)) { k = 'par'; v = t.replace(/^\s*@\s+/, ''); }
      else if (/^\s*!\s/.test(t)) { k = 'warn'; v = t.replace(/^\s*!\s+/, ''); }
      else if (/^\s*#(\s|$)/.test(t)) { k = 'txt'; v = t.replace(/^\s*#\s?/, ''); }
      else if (!t.trim()) { k = 'blank'; v = ''; }
      else { k = 'cmd'; v = t; }
      cur.items.push({ k: k, v: v, cond: cond });
    });
    steps.forEach(function (s) {                 // linhas em branco só contam dentro do comando
      while (s.items.length && s.items[s.items.length - 1].k === 'blank') s.items.pop();
    });
    return steps;
  }
  /* texto de explicação: `código`, **negrito** e tokens da bancada */
  function rich(t) {
    return esc(repl(t)).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  }
  /* a linha vale para a distro/rota escolhida? (sem escolha: mostra tudo, com etiqueta) */
  function active(cond) {
    if (!cond) return true;
    var so = document.documentElement.getAttribute('data-so') || 'none';
    var dns = document.documentElement.getAttribute('data-dns') || 'none';
    if (cond === 'ub') return so !== 'rocky';
    if (cond === 'rk') return so !== 'ubuntu';
    if (cond === 'dint') return dns !== 'bind';
    if (cond === 'dbind') return dns !== 'interno';
    return true;
  }
  var TAG = { ub: 'Ubuntu', rk: 'Rocky', dint: 'DNS interno', dbind: 'BIND9' };

  /* ---------- montagem ---------- */
  function cmdText(step, withTitle) {
    var lines = [];
    step.items.forEach(function (it) {
      if ((it.k === 'cmd' || it.k === 'blank') && active(it.cond)) lines.push(it.v);
    });
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    if (!lines.length) return '';
    var c = OSKIND === 'cmd' ? 'rem ' : '# ';
    return (withTitle && step.title ? c + repl(step.title) + '\n' : '') + lines.join('\n');
  }
  var OSKIND = '';
  function renderList(it) {
    OSKIND = it.lang === 'plain' && /prompt|cmd/i.test(it.lbl) ? 'cmd' : '';
    var done = DONE[it.id] || [], visible = 0, html = '';
    it.steps.forEach(function (s, i) {
      if (!active(s.cond)) return;
      visible++;
      var body = '', pars = '', exps = '', warns = '', code = cmdText(s, false);
      s.items.forEach(function (x) {
        if (!active(x.cond)) return;
        var tag = x.cond && (document.documentElement.getAttribute('data-so') || 'none') === 'none' && (x.cond === 'ub' || x.cond === 'rk') ? '<span class="sttag">' + TAG[x.cond] + '</span> ' : '';
        if (x.k === 'txt') body += x.v ? '<p>' + tag + rich(x.v) + '</p>' : '';
        else if (x.k === 'par') { var p = x.v.split('|'); pars += '<dt><code>' + esc(repl(p[0].trim())) + '</code></dt><dd>' + rich((p.slice(1).join('|') || '').trim()) + '</dd>'; }
        else if (x.k === 'exp') exps += '<div class="stexp">' + tag + rich(x.v) + '</div>';
        else if (x.k === 'warn') warns += '<div class="stwarn">' + tag + rich(x.v) + '</div>';
      });
      var hl = api().hl ? api().hl(code, it.lang) : esc(repl(code));
      html += '<li class="st' + (done.indexOf(i) >= 0 ? ' ok' : '') + '" data-i="' + i + '">' +
        '<div class="stn" aria-hidden="true">' + visible + '</div><div class="stb">' +
        (s.title ? '<div class="stt">' + (s.cond ? '<span class="sttag">' + TAG[s.cond] + '</span> ' : '') + rich(s.title) + '</div>' : '') + body +
        (code ? (window.TERM && TERM.view() === 'term' && it.lang !== 'plain'
          ? '<div class="stc stterm"><div class="stch"><span>' + esc(it.short) + ' · terminal</span><button type="button" class="cp">Copiar</button></div>' + TERM.build(repl(code), it.lang, it.lbl, it.box) + '</div>'
          : '<div class="stc"><div class="stch"><span>' + esc(it.short) + '</span><button type="button" class="cp">Copiar</button></div><pre><code>' + hl + '</code></pre></div>') : '') +
        (pars ? '<dl class="stpar">' + pars + '</dl>' : '') + exps + warns +
        '<label class="stdone"><input type="checkbox"' + (done.indexOf(i) >= 0 ? ' checked' : '') + '> feito</label>' +
        '</div></li>';
    });
    it.ol.innerHTML = html;
    it.intro.innerHTML = (it.steps.intro || []).filter(function (x) { return active(x.cond); }).map(function (x) { return '<p>' + rich(x.v) + '</p>'; }).join('');
    it.intro.hidden = !it.intro.innerHTML;
    var n = done.filter(function (i) { return it.steps[i] && active(it.steps[i].cond); }).length;
    it.prog.textContent = n + '/' + visible + ' feitos';
    it.count.textContent = visible + (visible === 1 ? ' passo' : ' passos');
    qq('li.st', it.ol).forEach(function (li) {
      var i = +li.getAttribute('data-i'), s = it.steps[i];
      var b = q('.cp', li); if (b) b.addEventListener('click', function () { if (api().copyText) api().copyText(repl(cmdText(s, true)), b); });
      q('.stdone input', li).addEventListener('change', function (ev) {
        var d = DONE[it.id] || (DONE[it.id] = []), k = d.indexOf(i);
        if (ev.target.checked && k < 0) d.push(i); if (!ev.target.checked && k >= 0) d.splice(k, 1);
        put('stepsdone', DONE); li.classList.toggle('ok', ev.target.checked);
        it.prog.textContent = d.filter(function (j) { return it.steps[j] && active(it.steps[j].cond); }).length + '/' + visible + ' feitos';
      });
    });
  }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function switcher(cls) {
    var d = document.createElement('div'); d.className = 'modesw' + cls;
    d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Como você quer seguir este bloco');
    d.innerHTML = '<button type="button" data-m="script">📜 Script completo</button><button type="button" data-m="steps">👣 Passo a passo</button>';
    qq('button', d).forEach(function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-m'), d); }); });
    return d;
  }
  function setMode(m, anchor) {
    var keep = api().keep || function (el, fn) { fn(); };
    keep(anchor, function () { MODE = m; put('mode', MODE); apply(); });
  }
  /* ---------- duas guias: "📜 Implementação · Script" e "👣 Implementação · Passo a passo" ---------- */
  var DUAL = [];
  function dual(root) {
    var vs = root && root.matches && root.matches('article.view') ? [root] : qq('article.view', root);
    vs.forEach(function (v) {
      var lt = v._lt; if (!lt || v._dual) return;
      var i = -1; lt.secs.forEach(function (s, j) { if (i < 0 && /Implementa/.test(s.getAttribute('data-t') || '')) i = j; });
      if (i < 0 || !q('script[type="text/x-steps"], .stl', lt.secs[i])) return;
      var b1 = lt.btns[i], b2 = document.createElement('button');
      b2.type = 'button'; b2.setAttribute('role', 'tab'); b2.className = 'ltdual';
      b1.textContent = '📜 Implementação · Script'; b2.textContent = '👣 Implementação · Passo a passo';
      ['ub', 'rk', 'dint', 'dbind'].forEach(function (k) { if (b1.classList.contains(k)) b2.classList.add(k); });
      b1.parentNode.insertBefore(b2, b1.nextSibling);
      var d = { v: v, i: i, b1: b1, b2: b2, busy: false };
      b1.addEventListener('click', function () { if (!d.busy && MODE !== 'script') setMode('script', b1); else sync(); });
      b2.addEventListener('click', function () { d.busy = true; b1.click(); d.busy = false; if (MODE !== 'steps') setMode('steps', b2); else sync(); });
      lt.bar.addEventListener('click', function () { setTimeout(sync, 0); });
      v._dual = d; DUAL.push(d);
      // o botão "Próxima aba" da aba anterior passa a dizer qual das duas vai abrir
      var nb = lt.secs[i - 1] && q('.ltnext .btn', lt.secs[i - 1]);
      if (nb) nb.textContent = 'Próxima aba: 🛠️ Implementação →';
    });
    sync();
  }
  function sync() {
    DUAL.forEach(function (d) {
      var on = d.v._lt && d.v._lt.cur === d.i;
      d.b1.classList.toggle('on', on && MODE !== 'steps'); d.b1.setAttribute('aria-selected', String(on && MODE !== 'steps'));
      d.b2.classList.toggle('on', on && MODE === 'steps'); d.b2.setAttribute('aria-selected', String(on && MODE === 'steps'));
    });
  }
  function apply() {
    document.documentElement.setAttribute('data-mode', MODE);
    sync();
    qq('.modesw button, .modepick button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-m') === MODE)); });
  }
  var VIS = ['ub', 'rk', 'dint', 'dbind', 'run'];
  var OBS = false;
  function init(root) {
    qq('script[type="text/x-steps"]', root).forEach(function (sc) {
      var box = sc.previousElementSibling;
      if (!box || !box.classList.contains('cb') || box.classList.contains('has-steps')) return;
      var src = sc.getAttribute('data-ref') ? ((window.LAB_STEPS || {})[sc.getAttribute('data-ref')] || '') : sc.textContent;   // roteiro externo (assets/passos.js) ou embutido
      var steps = parse(src);
      if (!steps.length) return;
      var pre = q('pre', box), code = q('code', pre) || pre;
      var cl = code.className + ' ' + pre.className;
      var lang = /\bplain\b/.test(cl) ? 'plain' : /\bps\b/.test(cl) ? 'ps' : (window.COURSE_OS === 'win' ? 'ps' : 'sh');
      var lbl = pre.getAttribute('data-l') || '';
      var cls = ''; VIS.forEach(function (k) { if (box.classList.contains(k) && k !== 'run') cls += ' ' + k; });
      box.classList.add('has-steps');
      var sw = switcher(cls); box.parentNode.insertBefore(sw, box);
      if (window.TERM) { var vs = TERM.switcher(); if (cls) vs.className += cls; box.parentNode.insertBefore(vs, box); }
      var wrap = document.createElement('div'); wrap.className = 'stl' + cls;
      wrap.innerHTML = '<div class="sth"><span class="stl1">👣 <b class="stlb"></b> · <span class="stcount"></span></span><span class="stprog"></span><button type="button" class="strst">Recomeçar</button></div><div class="stin" hidden></div><ol class="sts"></ol>';
      box.parentNode.insertBefore(wrap, sc);
      // nome curto da linguagem: o 1º trecho do rótulo ("Bash · …"), senão pela linguagem do bloco
      var first = (lbl.split('·')[0] || '').trim();
      var short = /^(PowerShell|Bash|Prompt|cmd|sh)\b/i.test(first) ? first.split(' ')[0] : lang === 'ps' ? 'PowerShell' : lang === 'sh' ? 'Bash' : (/prompt|cmd/i.test(lbl) ? 'Prompt' : 'Texto');
      var it = { box: box, id: hash(lbl + '|' + src), steps: steps, lang: lang, lbl: lbl, short: short, ol: q('.sts', wrap), prog: q('.stprog', wrap), count: q('.stcount', wrap), lb: q('.stlb', wrap), intro: q('.stin', wrap) };
      q('.strst', wrap).addEventListener('click', function () { delete DONE[it.id]; put('stepsdone', DONE); renderList(it); });
      LIST.push(it);
    });
    qq('.modepick', root).forEach(function (d) {
      if (d.childElementCount) return;
      d.innerHTML = '<button type="button" data-m="script">📜 Script completo</button><button type="button" data-m="steps">👣 Passo a passo</button>';
      qq('button', d).forEach(function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-m'), d); }); });
      if (!d.nextElementSibling || !d.nextElementSibling.classList.contains('viewpick')) { var vp = document.createElement('div'); vp.className = 'viewpick'; vp.setAttribute('role', 'group'); vp.setAttribute('aria-label', 'Como exibir os comandos'); d.parentNode.insertBefore(vp, d.nextSibling); }
    });
    if (window.TERM) TERM.init(root);
    dual(root);
    apply(); render();
    // distro (Ubuntu/Rocky) ou rota de DNS mudou: refaz os passos que dependem delas
    if (window.MutationObserver && !OBS) OBS = new MutationObserver(render); if (OBS && !OBS._on) { OBS._on = 1; OBS.observe(document.documentElement, { attributes: true, attributeFilter: ['data-so', 'data-dns'] }); }
  }
  function render() {
    LIST.forEach(function (it) { it.lb.textContent = repl(it.lbl.replace(/^[^·]*·\s*/, '') || it.lbl); renderList(it); });
  }
  return { init: init, render: render, parse: parse, mode: function () { return MODE; } };
})();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { STEPS.init(); }); else STEPS.init();

/* ===== Roteiro animado (componente comum aos cursos de Windows Server e Linux Server) =====
 * Uma animação etapa a etapa, descrita por dados dentro da própria lição:
 *   <div class="story" data-fs="Título"><script type="application/json">{ … }<\/script></div>
 * Dados: { title, w, h,
 *   boxes: [{id, x, y, w, h, label, sub, kind: 'srv'|'cli'|'zone'|'store'|'net'}],
 *   chips: [{id, t, c}]                      c = cor: core | file | net | sec | bkp | prt | gpo | old
 *   steps: [{t, d, at: {chip: box|'x'}, st: {box: 'ok'|'warn'|'bad'|'off'|'new'|'gone'|''},
 *            fl: [[de, para, rótulo, 'ok'|'warn'|'bad'|'info']], pre: [], run: [], pos: [], ref: [[texto, url]]}] }
 * "at" e "st" acumulam de uma etapa para a outra: cada etapa diz só o que MUDA.
 * © 2026 Prof. Daniel Santos · Grupo Iconne · CC BY-NC-SA 4.0                                          */
var STORY = (function () {
  var LIST = [];
  function q(s, r) { return (r || document).querySelector(s); }
  function qq(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function T(t) { return window.LABAPI && window.LABAPI.repl ? window.LABAPI.repl(t) : t; }
  function rich(t) { return esc(T(t)).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); }
  var CW = 150, CH = 24, GAP = 6;     // tamanho dos "chips" (papéis/serviços)

  /* estado acumulado até a etapa k */
  function stateAt(d, k) {
    var at = {}, st = {};
    for (var i = 0; i <= k; i++) {
      var s = d.steps[i];
      Object.keys(s.at || {}).forEach(function (c) { at[c] = s.at[c]; });
      Object.keys(s.st || {}).forEach(function (b) { st[b] = s.st[b]; });
    }
    return { at: at, st: st };
  }
  function boxOf(d, id) { for (var i = 0; i < d.boxes.length; i++) if (d.boxes[i].id === id) return d.boxes[i]; return null; }
  /* posição de cada chip dentro da caixa onde ele está nesta etapa */
  function layout(d, at) {
    var pos = {}, count = {};
    d.chips.forEach(function (c) {
      var b = boxOf(d, at[c.id]); if (!b) return;
      var cols = Math.max(1, Math.floor((b.w - 16 + GAP) / (CW + GAP)));
      var n = count[b.id] || 0; count[b.id] = n + 1;
      var col = n % cols, row = Math.floor(n / cols);
      var used = Math.min(cols, 99), x0 = b.x + 8 + ((b.w - 16) - (used * CW + (used - 1) * GAP)) / 2;
      pos[c.id] = { x: Math.round(x0 + col * (CW + GAP)), y: b.y + (b.sub ? 50 : 36) + row * (CH + GAP) };
    });
    return pos;
  }
  function center(b) { return [b.x + b.w / 2, b.y + b.h / 2]; }
  function edge(a, b) {                // ponto na borda de a, na direção de b
    var ca = center(a), cb = center(b), dx = cb[0] - ca[0], dy = cb[1] - ca[1];
    if (!dx && !dy) return ca;
    var sx = dx ? (a.w / 2) / Math.abs(dx) : Infinity, sy = dy ? (a.h / 2) / Math.abs(dy) : Infinity, s = Math.min(sx, sy);
    return [ca[0] + dx * s, ca[1] + dy * s];
  }
  function build(it) {
    var d = it.d, W = d.w || 960, H = d.h || 440;
    var g = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(T(d.title || '')) + '">' +
      '<defs><marker id="sar-' + it.uid + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="sarh"/></marker></defs>' +
      '<g class="sbx">';
    d.boxes.forEach(function (b) {
      g += '<g class="sb k-' + (b.kind || 'srv') + '" data-b="' + b.id + '"><rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="12"/>' +
        '<text class="sbl" x="' + (b.x + 12) + '" y="' + (b.y + 21) + '" data-t="' + esc(b.label) + '"></text>' +
        (b.sub ? '<text class="sbs" x="' + (b.x + 12) + '" y="' + (b.y + 38) + '" data-t="' + esc(b.sub) + '"></text>' : '') +
        '<text class="sbst" x="' + (b.x + b.w - 10) + '" y="' + (b.y + 21) + '" text-anchor="end"></text></g>';
    });
    g += '</g><g class="sfl"></g><g class="sch">';
    d.chips.forEach(function (c) {
      g += '<g class="sc c-' + (c.c || 'core') + '" data-c="' + c.id + '" style="opacity:0"><rect width="' + CW + '" height="' + CH + '" rx="7"/>' +
        '<text x="' + (CW / 2) + '" y="16" text-anchor="middle" data-t="' + esc(c.t) + '"></text></g>';
    });
    g += '</g></svg>';
    it.svg.innerHTML = g;
    it.flows = q('.sfl', it.svg);
    it.texts();
  }
  var STLBL = { ok: '✔ pronto', warn: '⚠ pendências', bad: '✖ falhando', off: '⏸ desconectado', 'new': '✨ novo', gone: '🗑 desativado' };
  function paint(it, k) {
    var d = it.d; k = Math.max(0, Math.min(d.steps.length - 1, k)); it.k = k;
    var s = stateAt(d, k), pos = layout(d, s.at), step = d.steps[k];
    qq('g.sb', it.svg).forEach(function (g) {
      var id = g.getAttribute('data-b'), v = s.st[id] || '';
      g.setAttribute('class', 'sb k-' + (boxOf(d, id).kind || 'srv') + (v ? ' s-' + v : ''));
      q('.sbst', g).textContent = STLBL[v] || '';
    });
    qq('g.sc', it.svg).forEach(function (g) {
      var id = g.getAttribute('data-c'), p = pos[id];
      if (p) { g.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)'; g.style.opacity = 1; g._p = p; }
      else { g.style.opacity = 0; if (g._p) g.style.transform = 'translate(' + g._p.x + 'px,' + (g._p.y - 12) + 'px)'; }
      g.classList.toggle('mv', !!(step.at && step.at[id]));
    });
    var fl = '';
    (step.fl || []).forEach(function (f, i) {
      var a = boxOf(d, f[0]), b = boxOf(d, f[1]); if (!a || !b) return;
      var p1 = edge(a, b), p2 = edge(b, a), path = 'M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' L' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
      var cls = f[3] || 'info', mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
      fl += '<path class="sf f-' + cls + '" d="' + path + '" marker-end="url(#sar-' + it.uid + ')"/>';
      if (cls !== 'bad') fl += '<circle r="5" class="sp f-' + cls + '"><animateMotion dur="2.2s" begin="' + (i * 0.35) + 's" repeatCount="indefinite" path="' + path + '"/></circle>';
      else fl += '<g class="sx"><line x1="' + (mx - 8) + '" y1="' + (my - 8) + '" x2="' + (mx + 8) + '" y2="' + (my + 8) + '"/><line x1="' + (mx + 8) + '" y1="' + (my - 8) + '" x2="' + (mx - 8) + '" y2="' + (my + 8) + '"/></g>';
      if (f[2]) fl += '<text class="sft" x="' + mx.toFixed(1) + '" y="' + (my - 9).toFixed(1) + '" text-anchor="middle">' + esc(T(f[2])) + '</text>';
    });
    it.flows.innerHTML = fl;
    // painel da etapa
    function list(a, cls, ttl) { return a && a.length ? '<div class="spc ' + cls + '"><h5>' + ttl + '</h5><ul>' + a.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul></div>' : ''; }
    it.panel.innerHTML = '<div class="sph"><span class="spn">Etapa ' + k + ' de ' + (d.steps.length - 1) + '</span><b>' + rich(step.t) + '</b></div>' +
      (step.d ? '<p class="spd">' + rich(step.d) + '</p>' : '') +
      '<div class="spg">' + list(step.pre, 'pre', '🔎 Pré-checagem') + list(step.run, 'run', '🛠️ Execução') + list(step.pos, 'pos', '✅ Pós-checagem') + '</div>' +
      (step.ref && step.ref.length ? '<div class="spr">📚 ' + step.ref.map(function (r) { return '<a href="' + esc(r[1]) + '" target="_blank" rel="noopener">' + esc(r[0]) + '</a>'; }).join(' · ') + '</div>' : '');
    qq('.sdot', it.el).forEach(function (b, i) { b.classList.toggle('on', i === k); b.classList.toggle('past', i < k); });
    it.prev.disabled = k === 0; it.next.disabled = k === d.steps.length - 1;
  }
  function setup(el) {
    if (el._story) return;
    var src = q('script[type="application/json"]', el); if (!src) return;
    var d; try { d = JSON.parse(src.textContent); } catch (x) { el.innerHTML = '<p class="small">Roteiro inválido: ' + esc(x.message) + '</p>'; return; }
    var it = { el: el, d: d, k: 0, uid: LIST.length + 1, timer: null };
    el._story = it;
    el.innerHTML = '<div class="sth2"><h4 class="stt2"></h4><div class="sctl"><button type="button" class="sbtn sprev">◀ Anterior</button><button type="button" class="sbtn splay">▶ Reproduzir</button><button type="button" class="sbtn snext">Próxima ▶</button></div></div>' +
      '<div class="sdots"></div><div class="ssvg"></div><div class="spanel" aria-live="polite"></div>';
    el.appendChild(src);
    it.svg = q('.ssvg', el); it.panel = q('.spanel', el); it.prev = q('.sprev', el); it.next = q('.snext', el); it.play = q('.splay', el);
    var dots = q('.sdots', el);
    d.steps.forEach(function (s, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'sdot'; b.textContent = i;
      b.title = 'Etapa ' + i + ': ' + s.t.replace(/`|\*\*/g, ''); b.addEventListener('click', function () { stop(it); paint(it, i); }); dots.appendChild(b);
    });
    it.texts = function () {
      q('.stt2', el).textContent = '🎬 ' + T(d.title || 'Roteiro');
      qq('[data-t]', it.svg).forEach(function (t) { t.textContent = T(t.getAttribute('data-t')); });
    };
    it.prev.addEventListener('click', function () { stop(it); paint(it, it.k - 1); });
    it.next.addEventListener('click', function () { stop(it); paint(it, it.k + 1); });
    it.play.addEventListener('click', function () {
      if (it.timer) { stop(it); return; }
      if (it.k === d.steps.length - 1) paint(it, 0);
      it.play.textContent = '⏸ Pausar';
      it.timer = setInterval(function () { if (it.k >= d.steps.length - 1) { stop(it); return; } paint(it, it.k + 1); }, 5500);
    });
    build(it); paint(it, d.start || 0); LIST.push(it);
  }
  function stop(it) { if (it.timer) clearInterval(it.timer); it.timer = null; it.play.textContent = '▶ Reproduzir'; }
  function init(root) { qq('.story', root).forEach(setup); }
  function render() { LIST.forEach(function (it) { it.texts(); paint(it, it.k); }); }
  return { init: init, render: render };
})();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { STORY.init(); }); else STORY.init();

/* ===== Lições sob demanda (comum aos dois cursos) =====
 * O index.html traz só a "casca" de cada lição (título, grupo, menu). O conteúdo chega de
 * licoes/<nome>.js na primeira vez que a lição é aberta — por <script src>, que funciona até
 * com o arquivo aberto direto do disco (file://), onde fetch() é bloqueado pelo navegador.
 * © 2026 Prof. Daniel Santos · Grupo Iconne · CC BY-NC-SA 4.0                              */
(function () {
  var BASE = 'licoes/', WAIT = {};
  function view(h) { return document.querySelector('article.view[data-h="' + h + '"]'); }
  // chamado pelo arquivo da lição: LAB_LESSON("nome", "<html>")
  window.LAB_LESSON = function (h, html) {
    var v = view(h); if (!v || !v.hasAttribute('data-lazy')) return;
    var tmp = document.createElement('div'); tmp.innerHTML = html;
    var stop = null;
    for (var c = v.firstElementChild; c; c = c.nextElementSibling) if (c.classList.contains('donebar') || c.classList.contains('pn')) { stop = c; break; }
    while (tmp.firstChild) v.insertBefore(tmp.firstChild, stop);
    v.removeAttribute('data-lazy'); v.classList.remove('loading');
    if (window.LABAPI && LABAPI.hydrate) LABAPI.hydrate(v);
    if (window.RNET && RNET.hydrate) RNET.hydrate(v);
    if (window.STEPS) STEPS.init(v);
    if (window.STORY) STORY.init(v);
    if (window.DOCS && DOCS.hydrate) DOCS.hydrate(v);
    var cbs = WAIT[h] || []; delete WAIT[h];
    cbs.forEach(function (f) { try { f(); } catch (x) { if (window.console) console.error(x); } });
  };
  window.LAB_LAZY = {
    ensure: function (v, cb) {
      var h = v.getAttribute('data-h');
      if (!v.hasAttribute('data-lazy')) { if (cb) cb(); return; }
      if (WAIT[h]) { if (cb) WAIT[h].push(cb); return; }
      WAIT[h] = cb ? [cb] : [];
      v.classList.add('loading');
      var s = document.createElement('script'); s.src = BASE + (v.getAttribute('data-src') || h + '.js'); s.async = true;
      s.onerror = function () {
        v.classList.remove('loading');
        v.insertAdjacentHTML('afterbegin', '<div class="co bad"><span class="t">⚠️ Não foi possível carregar esta lição</span>Confira se a pasta <code>licoes/</code> está ao lado do <code>index.html</code> (extraia o zip inteiro). Arquivo: <code>' + s.src + '</code></div>');
      };
      document.head.appendChild(s);
    },
    // carrega todas (impressão, documentação do projeto, busca completa)
    all: function (done) {
      var vs = Array.prototype.slice.call(document.querySelectorAll('article.view[data-lazy]')), n = vs.length;
      if (!n) { if (done) done(); return; }
      vs.forEach(function (v) { LAB_LAZY.ensure(v, function () { if (--n === 0 && done) done(); }); });
    }
  };
  // link direto (index.html#licao): o motor do curso pode ter roteado antes deste arquivo existir
  function kick() {
    var v = document.querySelector('article.view.on[data-lazy]');
    if (v) LAB_LAZY.ensure(v, function () { try { window.dispatchEvent(new HashChangeEvent('hashchange')); } catch (x) { } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(kick, 0); }); else setTimeout(kick, 0);
})();

/* =====================================================================
   DOCS — Projeto de Migração
   Templates por etapa, upload das coletas (IndexedDB), checklist com
   sugestão automática, comparação As-Is × As-Built, plano de ação 5W2H,
   painel e documento oficial para impressão/PDF com marca d'água.
   Tudo fica no navegador do aluno: sem servidor, funciona offline.
   © 2026 Prof. Daniel Santos · Grupo Iconne · CC BY-NC-SA 4.0
   ===================================================================== */
var DOCS = (function () {
  'use strict';
  var PROF = 'Prof. Daniel Santos', ORG = 'Grupo Iconne', LIC = 'CC BY-NC-SA 4.0';
  var AVISO = 'Material didático — proibida cópia, reprodução ou distribuição';
  var STS = [['', '— status —'], ['ok', '✅ Conforme'], ['pend', '⏳ Pendente'], ['nc', '❌ Não conforme'], ['na', '➖ Não se aplica']];
  var TSTS = ['', '✅ Migrado', '⏳ Pendente', '❌ Falhou', '➖ N/A'];
  var D = null, S = null, KEY = '', UP = {}, tSave = null;

  function q(s, r) { return (r || document).querySelector(s); }
  function qq(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function T(s) { var R = window.LABAPI && window.LABAPI.repl; return R ? R(String(s == null ? '' : s)) : String(s == null ? '' : s); }
  function rich(s) { return T(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>'); }
  function hoje() { var d = new Date(); return d.toISOString().slice(0, 10); }
  function br(d) { return d ? d.split('-').reverse().join('/') : ''; }

  /* ---------- definição (JSON embutido na visão "projeto") ---------- */
  function def() {
    if (D) return D;
    var s = document.getElementById('migdef'); if (!s) return null;
    try { D = JSON.parse(s.textContent); } catch (e) { return null; }
    D.byN = {}; D.stages.forEach(function (st) { D.byN[st.n] = st; });
    return D;
  }
  function lesson(h) {
    var v = q('article.view[data-h="' + h + '"]');
    return v ? (v.getAttribute('data-n') || '') + ' — ' + (v.getAttribute('data-nav') || h) : h;
  }
  function links(s) { return String(s).replace(/\[\[([\w-]+)\]\]/g, function (m, h) { return '<a href="#' + h + '">' + esc(lesson(h)) + '</a>'; }); }
  function linksTxt(s) { return String(s).replace(/\[\[([\w-]+)\]\]/g, function (m, h) { return lesson(h); }); }

  /* ---------- estado local ---------- */
  function st() {
    if (S) return S;
    KEY = 'mig:' + def().course;
    try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
    ['id', 'f', 't', 'ck', 'plan', 'ver'].forEach(function (k) { S[k] = S[k] || {}; });
    return S;
  }
  function save(now) {
    clearTimeout(tSave);
    var go = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('⚠️ Não consegui salvar no navegador (armazenamento cheio ou bloqueado).'); } paintSummaries(); };
    if (now) go(); else tSave = setTimeout(go, 350);
  }
  function toast(m) {
    var t = q('#migtoast'); if (!t) { t = document.createElement('div'); t.id = 'migtoast'; document.body.appendChild(t); }
    t.textContent = m; t.className = 'on'; clearTimeout(t._t); t._t = setTimeout(function () { t.className = ''; }, 2600);
  }

  /* ---------- uploads: IndexedDB (os arquivos de coleta podem ser grandes) ---------- */
  var dbp = null;
  function idb() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      if (!window.indexedDB) return rej(new Error('sem IndexedDB'));
      var r; try { r = indexedDB.open('labmig', 1); } catch (e) { return rej(e); }
      r.onupgradeneeded = function () { r.result.createObjectStore('up'); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
    });
    return dbp;
  }
  function tx(mode, fn) { return idb().then(function (db) { return new Promise(function (res, rej) { var t = db.transaction('up', mode), o = t.objectStore('up'), out = fn(o); t.oncomplete = function () { res(out && out.result !== undefined ? out.result : out); }; t.onerror = function () { rej(t.error); }; }); }); }
  function upKey(slot, name) { return def().course + ':' + slot + '|' + name; }
  function loadUploads() {
    var pre = def().course + ':';
    return tx('readonly', function (o) { var acc = [], r = o.openCursor(); r.onsuccess = function () { var c = r.result; if (!c) return; if (String(c.key).indexOf(pre) === 0) acc.push(c.value); c.continue(); }; return acc; })
      .then(function (all) { UP = {}; all.forEach(function (u) { (UP[u.slot] = UP[u.slot] || []).push(u); }); return UP; })
      .catch(function () { UP = UP || {}; return UP; });
  }
  function putUpload(u) { (UP[u.slot] = (UP[u.slot] || []).filter(function (x) { return x.name !== u.name; })).push(u); return tx('readwrite', function (o) { o.put(u, upKey(u.slot, u.name)); }).catch(function () { toast('⚠️ IndexedDB indisponível: o arquivo fica só nesta sessão.'); }); }
  function delUpload(slot, name) { UP[slot] = (UP[slot] || []).filter(function (x) { return x.name !== name; }); return tx('readwrite', function (o) { o.delete(upKey(slot, name)); }).catch(function () { }); }

  /* ---------- formato das coletas: "### SECAO" + CSV ---------- */
  function csv(l) {
    var r = [], v = '', qt = false;
    for (var i = 0; i < l.length; i++) {
      var c = l[i];
      if (qt) { if (c === '"') { if (l[i + 1] === '"') { v += '"'; i++; } else qt = false; } else v += c; }
      else if (c === '"') qt = true; else if (c === ',') { r.push(v); v = ''; } else v += c;
    }
    r.push(v); return r;
  }
  function parse(txt) {
    var out = {}, cur = null;
    String(txt).replace(/^﻿/, '').split(/\r?\n/).forEach(function (l) {
      var m = l.match(/^###\s*([A-Z0-9_]+)/); if (m) { cur = out[m[1]] = out[m[1]] || { h: null, rows: [] }; return; }
      if (!cur || !l.trim() || /^#TYPE /.test(l)) return;
      var c = csv(l); if (!cur.h) cur.h = c; else cur.rows.push(c);
    });
    return out;
  }
  /* todas as seções de um slot (vários arquivos = vários servidores) */
  function secs(slot) {
    var acc = {};
    (UP[slot] || []).forEach(function (u) {
      var p = u.p || (u.p = parse(u.text));
      Object.keys(p).forEach(function (k) {
        var a = acc[k] = acc[k] || { h: p[k].h, rows: [] };
        p[k].rows.forEach(function (r) { var o = {}; (p[k].h || []).forEach(function (h, i) { o[h] = r[i]; }); o._src = u.name; a.rows.push(o); });
      });
    });
    return acc;
  }
  function sha(text) {
    try {
      if (!window.crypto || !crypto.subtle) throw 0;
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (b) { return [].map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
    } catch (e) { return Promise.resolve(''); }
  }

  /* =================================================================
     Identificação do projeto (aluno, turma, empresa fictícia)
     ================================================================= */
  var IDF = [['aluno', 'Aluno(a)', 'Nome completo'], ['ra', 'RA / matrícula', ''], ['turma', 'Turma', 'ex.: TI64'],
    ['empresa', 'Empresa (fictícia) do projeto', 'ex.: Iconne Comércio Ltda.'], ['sponsor', 'Patrocinador (quem aprova)', 'ex.: Diretor(a) de TI'],
    ['gp', 'Gerente do projeto', 'normalmente você'], ['inicio', 'Início do projeto', '', 'date']];
  function renderId(el) {
    var s = st();
    el.innerHTML = '<div class="migcard"><h4>🪪 Identificação — aparece em todas as páginas dos documentos</h4><div class="migg">' +
      IDF.map(function (f) { return '<label class="fld"><span>' + f[1] + '</span><input data-id="' + f[0] + '" type="' + (f[3] || 'text') + '" placeholder="' + esc(f[2]) + '" value="' + esc(s.id[f[0]] || '') + '"></label>'; }).join('') +
      '</div><p class="mignote">Professor e empresa do material (fixos): <b>' + PROF + ' · ' + ORG + '</b>. Os dados ficam só neste navegador; use <b>Exportar projeto</b> para levar para outro computador.</p>' +
      '<div class="migbtns"><button type="button" class="mbtn" data-act="export">💾 Exportar projeto (.json)</button><label class="mbtn migfile">📂 Importar projeto<input type="file" accept=".json,application/json" data-act="import" hidden></label>' +
      '<button type="button" class="mbtn" data-act="dossie">📚 Dossiê completo (PDF)</button><button type="button" class="mbtn bad" data-act="reset">🗑️ Apagar projeto</button></div></div>';
    qq('input[data-id]', el).forEach(function (i) { i.addEventListener('input', function () { s.id[i.dataset.id] = i.value; save(); }); });
  }

  /* =================================================================
     Etapa: template, coleta, checklist
     ================================================================= */
  /* campo que depende de outro (ex.: textos da estratégia escolhida): o padrão muda com a escolha */
  function exDate(n) { var d = new Date(); d.setDate(d.getDate() + (n || 0)); return d; }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function br(d) { return d.toLocaleDateString('pt-BR'); }
  function exv(x, isDate) {   /* exemplo → texto com os dados do aluno */
    var i = st().id || {};
    var r = String(x).replace(/@hoje([+-]\d+)?/g, function (m, n) { var d = exDate(+(n || 0)); return isDate ? iso(d) : br(d); })
      .replace(/@ano/g, String(new Date().getFullYear()))
      .replace(/@aluno/g, i.aluno || 'Aluno(a)').replace(/@empresa/g, i.empresa || 'a empresa').replace(/@sponsor/g, i.sponsor || 'Diretor(a) da empresa');
    return T(r);
  }
  function fillExample(n) {
    var stg = def().byN[n], s = st(), nf = 0, nt = 0;
    (stg.fields || []).forEach(function (f) {
      if (f.ex == null) return;
      var cur = fval(f);
      if (String(cur || '').trim()) return;           /* não apaga o que o aluno já escreveu */
      s.f[f.id] = exv(f.ex, f.type === 'date'); nf++;
    });
    (stg.tables || []).forEach(function (t) {
      if (!t.ex) return;
      var rows = tableRows(t);
      if (rows.some(function (r) { return r.some(function (c) { return String(c || '').trim(); }); })) return;
      s.t[t.id] = t.ex.map(function (r) { return r.map(function (c) { return exv(c); }); }); nt++;
    });
    save(true); refresh();
    toast(nf + nt ? '✨ Exemplo aplicado: ' + nf + ' campo(s)' + (nt ? ' e ' + nt + ' tabela(s)' : '') + ' — revise e ajuste ao seu cenário' : 'Nada vazio para completar: os campos já têm conteúdo');
  }
  function fieldById(id) { var r = null; def().stages.forEach(function (g) { (g.fields || []).forEach(function (f) { if (f.id === id) r = f; }); }); return r; }
  function fval(f) { var s = st(); return s.f[f.id] != null ? s.f[f.id] : fdef(f); }
  function fdef(f, depVal) {
    if (f.dep && f.vals) {
      var d = fieldById(f.dep), dv = depVal != null ? depVal : (d ? fval(d) : '');
      if (f.vals[dv] != null) return T(f.vals[dv]);
    }
    return T(f.v || '');
  }
  function norm(x) { return String(x || '').replace(/\s+/g, ' ').trim(); }
  function depChanged(id, prev, now) {
    var s = st();
    def().stages.forEach(function (g) {
      (g.fields || []).forEach(function (f) {
        if (f.dep !== id) return;
        var el = document.querySelector('.migform [data-f="' + f.id + '"]'), oldDef = fdef(f, prev), cur = s.f[f.id];
        var edited = cur != null && norm(cur) !== norm(oldDef) && norm(cur) !== norm(fdef(f, now));
        var note = el && el.parentNode.querySelector('.migdep');
        if (note) note.remove();
        if (!edited) { delete s.f[f.id]; if (el) { el.value = fdef(f); el.classList.add('migflash'); setTimeout(function () { el.classList.remove('migflash'); }, 900); } }
        else if (el) {
          el.insertAdjacentHTML('afterend', '<div class="migdep">✏️ Você editou este texto. A estratégia mudou para <b>' + esc(now) + '</b>. <button type="button" class="mbtn x" data-act="depreset" data-f="' + f.id + '">↺ Usar o texto padrão dessa estratégia</button></div>');
        }
      });
    });
    save();
  }
  function badge(kind) {
    return kind === 'fill' ? '<em class="migbdg fill">✍️ preencha</em>' : kind === 'review' ? '<em class="migbdg rev">🔍 revise a sugestão</em>' :
      kind === 'coleta' ? '<em class="migbdg col">⬆ vem da coleta</em>' : '<em class="migbdg ref">📖 referência</em>';
  }
  function fieldHtml(f, v) {
    var a = ' data-f="' + f.id + '"', val = esc(v == null ? fdef(f) : v), ph = f.ph ? ' placeholder="' + esc(T(f.ph)) + '"' : '';
    if (!f.ph && f.ex && f.type !== 'date' && f.type !== 'sel') ph = ' placeholder="Ex.: ' + esc(exv(f.ex).slice(0, 120)) + '"';
    var inp = f.type === 'area' ? '<textarea rows="' + (f.rows || 3) + '"' + a + ph + '>' + val + '</textarea>'
      : f.type === 'sel' ? '<select' + a + '>' + ['<option value=""></option>'].concat(f.opt.map(function (o) { return '<option' + (o === (v == null ? T(f.v) : v) ? ' selected' : '') + '>' + esc(o) + '</option>'; })).join('') + '</select>'
        : '<input type="' + (f.type || 'text') + '"' + a + ph + ' value="' + val + '">';
    var kind = (f.v || f.vals) ? 'review' : 'fill';
    return '<label class="fld' + (f.wide ? ' wide' : '') + '"><span>' + rich(f.l) + (f.hint ? ' <i class="mighint" title="' + esc(T(f.hint)) + '">ⓘ</i>' : '') + ' ' + badge(kind) + '</span>' +
      (f.h ? '<small class="migh">' + rich(f.h) + '</small>' : '') + inp + '</label>';
  }
  function colOf(c) { return typeof c === 'string' ? { l: c } : c; }
  function tableRows(t) { var s = st(); return s.t[t.id] || (t.rows || []).map(function (r) { return r.map(T); }); }
  function tableHtml(t) {
    var cols = t.cols.map(colOf), rows = tableRows(t);
    var h = '<div class="migtbl" data-t="' + t.id + '"><div class="migth"><h5>' + rich(t.l) + ' ' + badge(t.mode || (t.from ? 'coleta' : rows.length ? 'review' : 'fill')) + '</h5>' +
      (t.from ? '<button type="button" class="mbtn" data-act="fill" data-t="' + t.id + '">⬆ Preencher pela coleta</button>' : '') +
      '<button type="button" class="mbtn" data-act="addrow" data-t="' + t.id + '">＋ Linha</button></div>' + (t.intro ? '<p class="migintro">' + rich(t.intro) + '</p>' : '') + (t.help ? '<p class="mignote">' + rich(t.help) + '</p>' : '') +
      '<div class="tw"><table class="tbl migedit"><thead><tr>' + cols.map(function (c) { return '<th>' + esc(T(c.l)) + '</th>'; }).join('') + '<th></th></tr></thead><tbody>';
    rows.forEach(function (r, i) {
      h += '<tr>' + cols.map(function (c, j) {
        var v = r[j] == null ? '' : r[j];
        if (c.type === 'sts') return '<td><select data-r="' + i + '" data-c="' + j + '">' + TSTS.map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></td>';
        if (c.type === 'sel') return '<td><select data-r="' + i + '" data-c="' + j + '"><option></option>' + c.opt.map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></td>';
        if (c.type === 'link') return '<td>' + links(v) + '</td>';
        return '<td><input data-r="' + i + '" data-c="' + j + '" value="' + esc(v) + '"' + (c.w ? ' style="min-width:' + c.w + 'ch"' : '') + '></td>';
      }).join('') + '<td><button type="button" class="mbtn x" data-act="delrow" data-t="' + t.id + '" data-r="' + i + '" title="Remover linha">✕</button></td></tr>';
    });
    return h + '</tbody></table></div></div>';
  }
  function uploadHtml(u) {
    var files = UP[u.slot] || [];
    return '<div class="migup" data-slot="' + u.slot + '"><div class="migth"><h5>⬆ ' + rich(u.l) + '</h5><span class="migupb"><label class="mbtn migfile" tabindex="0">📂 Escolher arquivo(s)<input type="file" multiple accept=".txt,.csv,.log,.json" data-act="up" data-slot="' + u.slot + '" hidden></label><button type="button" class="mbtn" data-act="pasteopen">📋 Colar o texto</button></span></div>' +
      '<div class="migpaste" hidden><p class="mignote">Sem como copiar o arquivo para o seu PC? Abra o .txt no servidor, selecione tudo (Ctrl+A), copie e cole aqui.</p><textarea rows="6" placeholder="### META&#10;…"></textarea><button type="button" class="mbtn pri" data-act="pasteadd" data-slot="' + u.slot + '">⬆ Adicionar como arquivo da coleta</button></div>' +
      (u.help ? '<p class="mignote">' + rich(u.help) + '</p>' : '') +
      '<div class="migdrop" data-slot="' + u.slot + '">' + (files.length ? files.map(function (f) {
        var p = f.p || (f.p = parse(f.text)), ks = Object.keys(p);
        return '<div class="migf"><b>📄 ' + esc(f.name) + '</b> <span>' + (f.size / 1024).toFixed(1) + ' KB · ' + esc(f.when) + '</span>' +
          '<span class="migsecs">' + (ks.length ? ks.map(function (k) { return '<i>' + k + ' ' + p[k].rows.length + '</i>'; }).join('') : '<i class="bad">nenhuma seção ### reconhecida</i>') + '</span>' +
          '<button type="button" class="mbtn" data-act="view" data-slot="' + u.slot + '" data-n="' + esc(f.name) + '">👁 Ver</button><button type="button" class="mbtn x" data-act="delup" data-slot="' + u.slot + '" data-n="' + esc(f.name) + '">✕</button></div>';
      }).join('') : '<span class="mignote">Arraste o arquivo da coleta para cá ou use o botão. Nada é enviado para a internet.</span>') + '</div></div>';
  }
  function ckState(id) { return st().ck[id] || (st().ck[id] = {}); }
  function ckHtml(stg) {
    var s = st();
    return '<div class="migck"><div class="migth"><h5>✅ Checklist da etapa ' + stg.n + ' ' + badge('fill') + '</h5>' +
      (stg.ck.some(function (c) { return c.auto; }) ? '<button type="button" class="mbtn" data-act="auto" data-s="' + stg.n + '">🤖 Aplicar resultados da coleta</button>' : '') + '</div>' +
      '<p class="migintro"><b>O que é:</b> a lista do que precisa estar provado para a etapa ser considerada concluída — cada item vem da norma ou da boa prática indicada embaixo dele. ' + (stg.guide && stg.guide.ck ? rich(stg.guide.ck) : '') + ' Escolha o <b>Status</b> de cada item, quem fez, a data e onde está a evidência.</p>' +
      '<div class="tw"><table class="tbl migedit"><thead><tr><th>#</th><th>Item</th><th>Status</th><th>Responsável</th><th>Prazo</th><th>Evidência / observação</th></tr></thead><tbody>' +
      stg.ck.map(function (c, i) {
        var k = s.ck[c.id] || {};
        return '<tr class="s-' + (k.s || 'none') + '"><td>' + stg.n + '.' + (i + 1) + '</td><td>' + rich(c.t) + (c.norm ? '<div class="mignorm">' + esc(c.norm) + '</div>' : '') + (c.auto ? '<div class="migauto" data-ck="' + c.id + '"></div>' : '') + '</td>' +
          '<td><select data-ck="' + c.id + '" data-k="s">' + STS.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (k.s || '') ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></td>' +
          '<td><input data-ck="' + c.id + '" data-k="r" value="' + esc(k.r || '') + '" placeholder="quem"></td>' +
          '<td><input type="date" data-ck="' + c.id + '" data-k="d" value="' + esc(k.d || '') + '"></td>' +
          '<td><input data-ck="' + c.id + '" data-k="e" value="' + esc(k.e || '') + '" placeholder="' + esc(T(c.ev || 'arquivo, print, comando')) + '"></td></tr>';
      }).join('') + '</tbody></table></div></div>';
  }
  function progress(stg) {
    var n = stg.ck.length, ok = 0, pend = 0, nc = 0;
    stg.ck.forEach(function (c) { var s = (st().ck[c.id] || {}).s; if (s === 'ok' || s === 'na') ok++; else if (s === 'nc') nc++; else pend++; });
    return { n: n, ok: ok, pend: pend, nc: nc, pct: n ? Math.round(100 * ok / n) : 0 };
  }
  function renderStage(el) {
    var d = def(); if (!d) return; var stg = d.byN[el.getAttribute('data-stage')]; if (!stg) return;
    var s = st(), p = progress(stg);
    var gd = stg.guide, steps = [];
    if (stg.fields && stg.fields.length) steps.push('<b>✍️ Preencha os campos</b> do template (cada um diz o que pedir e traz um exemplo).');
    if ((stg.tables || []).length) steps.push('<b>Complete as tabelas</b>: o selo de cada uma diz se você <i>preenche</i>, <i>revisa a sugestão</i> ou se ela <i>vem da coleta</i>.');
    if ((stg.uploads || []).length) steps.push('<b>⬆ Envie a coleta</b>: a aba 🧰 Coleta mostra como gerar o arquivo e trazê-lo até aqui; depois use <b>⬆ Preencher pela coleta</b> nas tabelas.');
    steps.push('<b>☑️ Marque o checklist</b>' + ((stg.ck || []).some(function (c) { return c.auto; }) ? ' (o botão 🤖 aplica o que a coleta já prova)' : '') + '.');
    steps.push('<b>📄 Gere o documento</b>: clique em <b>Gerar documento ' + esc(stg.code) + '</b>, depois em <b>🖨 Imprimir / Salvar PDF</b>, e guarde o PDF — ele é a <b>prova</b> de que esta etapa foi documentada.');
    var guide = gd ? '<div class="migguide"><div class="migghd"><h4>🧭 O que fazer nesta etapa</h4><button type="button" class="mbtn" data-act="example" data-s="' + stg.n + '" title="Completa só o que está vazio, com os seus dados; nada que você escreveu é apagado">✨ Preencher com exemplo</button></div>' +
      '<p>' + rich(gd.intro) + '</p><p class="mignote"><b>Por que importa:</b> ' + rich(gd.why) + '</p><ol>' + steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>' +
      '<p class="mignote">Selos: ' + badge('fill') + ' é seu para preencher · ' + badge('review') + ' já vem com sugestão — confira e ajuste · ' + badge('coleta') + ' preenchido pelo arquivo da coleta · ' + badge('ref') + ' só para consulta. O <b>✨ Preencher com exemplo</b> completa o que estiver vazio com um exemplo usando os seus dados — depois é só editar.</p></div>' : '';
    el.innerHTML = guide + '<div class="migbar"><div class="migpb"><i style="width:' + p.pct + '%"></i></div><span><b>' + p.pct + '%</b> da etapa ' + stg.n + ' · ' + p.ok + '/' + p.n + ' itens conformes' + (p.nc ? ' · <b class="bad">' + p.nc + ' não conforme(s)</b>' : '') + '</span>' +
      '<button type="button" class="mbtn" data-act="doc" data-s="' + stg.n + '">📄 Gerar documento ' + esc(stg.code) + '</button><a class="mbtn" href="#proj-plano">🗂 Plano de ação</a></div>' +
      (stg.fields && stg.fields.length ? '<div class="migcard"><h4>📝 ' + esc(T(stg.doc)) + ' — campos do template</h4><div class="migg">' + stg.fields.map(function (f) { return fieldHtml(f, s.f[f.id]); }).join('') + '</div></div>' : '') +
      (stg.tables || []).map(tableHtml).join('') +
      (stg.uploads || []).map(uploadHtml).join('') +
      (stg.diff ? '<div class="migcard"><div class="migth"><h4>🔍 Comparação As-Is (antes) × As-Built (depois)</h4><button type="button" class="mbtn" data-act="diff" data-s="' + stg.n + '">Comparar agora</button></div><div class="migdiff"></div></div>' : '') +
      ckHtml(stg);
    paintAuto(el, stg); if (stg.diff) paintDiff(el, stg);
    hy(el);
  }
  function hy(el) { if (window.RNET && RNET.hydrate) try { RNET.hydrate(el); } catch (e) { } if (window.FIX && FIX.tipify) try { FIX.tipify(el); } catch (e) { } }

  /* ---------- sugestão automática a partir das coletas ---------- */
  function autoEval(c) {
    var a = c.auto;
    if (a.diff != null) {
      var r0 = diffCalc(def().byN[a.diff]), miss = 0, data = 0;
      r0.forEach(function (x) { if (!x.noData) { data++; miss += x.miss.length; } });
      return data ? { s: miss ? 'nc' : 'ok', msg: miss ? miss + ' item(ns) faltando no destino' : 'nada faltando em ' + data + ' comparação(ões)' } : null;
    }
    if (a.tbl) {
      var td = tableDef(a.tbl), si = td.cols.map(colOf).findIndex(function (k) { return k.type === 'sts'; }), rs = tableRows(td), done = rs.filter(function (r) { return r[si] === TSTS[1] || r[si] === TSTS[4]; }).length;
      return { s: done === rs.length && rs.length ? 'ok' : 'pend', msg: done + '/' + rs.length + ' linhas migradas ou N/A' };
    }
    var rows = (secs(a.slot)[a.sec] || {}).rows || [];
    if (a.key) {
      var r = rows.filter(function (x) { return x.Check === a.key; });
      if (!r.length) return null;
      var bad = r.filter(function (x) { return !/^(OK|PASS|True)$/i.test(x.Result); });
      return { s: bad.length ? 'nc' : 'ok', msg: r.map(function (x) { return (x._src ? x._src.replace(/\.txt$/, '') + ': ' : '') + x.Result + (x.Detail ? ' — ' + x.Detail : ''); }).join(' · ') };
    }
    if (a.min != null) return { s: rows.length >= a.min ? 'ok' : 'pend', msg: rows.length + ' registro(s) em ' + a.sec };
    if (a.max != null) return { s: rows.length <= a.max ? 'ok' : 'nc', msg: rows.length + ' registro(s) em ' + a.sec + (rows.length ? ': ' + rows.slice(0, 4).map(function (x) { return x[Object.keys(x)[0]]; }).join(', ') + (rows.length > 4 ? '…' : '') : '') };
    return null;
  }
  function paintAuto(el, stg) {
    stg.ck.forEach(function (c) {
      var box = q('.migauto[data-ck="' + c.id + '"]', el); if (!box) return;
      var r = autoEval(c);
      box.innerHTML = r ? '🤖 coleta: <b class="' + (r.s === 'ok' ? 'ok' : 'bad') + '">' + (r.s === 'ok' ? 'sugere ✅' : r.s === 'nc' ? 'sugere ❌' : 'sugere ⏳') + '</b> ' + esc(r.msg) : '🤖 sem coleta ainda (' + esc(c.auto.sec) + ')';
    });
  }
  function applyAuto(n) {
    var stg = def().byN[n], k = 0;
    stg.ck.forEach(function (c) { if (!c.auto) return; var r = autoEval(c); if (!r) return; var cs = ckState(c.id); if (cs.s === 'na') return; cs.s = r.s; if (!cs.e) cs.e = 'coleta: ' + r.msg.slice(0, 120); k++; });
    save(true); refresh(); toast(k ? '🤖 ' + k + ' item(ns) atualizados pela coleta' : 'Nenhuma coleta com resultado para esta etapa');
  }

  /* ---------- As-Is × As-Built ---------- */
  function diffCalc(stg) {
    var A = secs(stg.diff.before), B = secs(stg.diff.after), out = [];
    stg.diff.secs.forEach(function (x) {
      var a = (A[x.sec] || {}).rows || [], b = (B[x.sec] || {}).rows || [];
      var kb = {}; b.forEach(function (r) { kb[String(r[x.key] || '').toLowerCase()] = r; });
      var miss = a.filter(function (r) { var k = String(r[x.key] || '').toLowerCase(); return k && !kb[k] && !(x.skip && new RegExp(T(x.skip), 'i').test(r[x.key])); });
      out.push({ l: x.l, sec: x.sec, a: a.length, b: b.length, miss: miss.map(function (r) { return r[x.key]; }), noData: !a.length || !b.length });
    });
    return out;
  }
  function paintDiff(el, stg) {
    var box = q('.migdiff', el); if (!box) return;
    var r = diffCalc(stg);
    box.innerHTML = '<div class="tw"><table class="tbl"><thead><tr><th>Item</th><th>Antes</th><th>Depois</th><th>Faltando no destino</th><th>Resultado</th></tr></thead><tbody>' +
      r.map(function (x) {
        return '<tr><td>' + esc(T(x.l)) + ' <code>' + x.sec + '</code></td><td>' + x.a + '</td><td>' + x.b + '</td><td>' + (x.miss.length ? esc(x.miss.slice(0, 12).join(', ')) + (x.miss.length > 12 ? '…' : '') : '—') + '</td><td>' +
          (x.noData ? '<span class="mignote">sem dados nas duas coletas</span>' : x.miss.length ? '<b class="bad">❌ ' + x.miss.length + ' faltando</b>' : '<b class="ok">✅ completo</b>') + '</td></tr>';
      }).join('') + '</tbody></table></div><p class="mignote">Os itens faltando entram automaticamente no plano de ação 5W2H. Itens retirados de propósito (ex.: o próprio {{SRV1}}) não contam.</p>';
    hy(box);
  }

  /* =================================================================
     Plano de ação 5W2H (pendências de todas as etapas)
     ================================================================= */
  /* etapa iniciada = já tem status, campo, tabela editada ou coleta enviada */
  function started(stg) {
    var s = st();
    return stg.ck.some(function (c) { return (s.ck[c.id] || {}).s; }) || (stg.fields || []).some(function (f) { return s.f[f.id]; }) ||
      (stg.tables || []).some(function (t) { return s.t[t.id]; }) || (stg.uploads || []).some(function (u) { return (UP[u.slot] || []).length; });
  }
  function pendencias(all) {
    var d = def(), s = st(), out = [];
    if (all == null) all = !!s.planAll;
    d.stages.forEach(function (stg) {
      if (!all && !started(stg)) return;
      stg.ck.forEach(function (c, i) {
        var k = s.ck[c.id] || {};
        if (k.s === 'ok' || k.s === 'na') return;
        out.push({ id: c.id, n: stg.n, ref: stg.n + '.' + (i + 1), what: T(c.t).replace(/\*\*|`/g, ''), why: T(c.why || stg.t) + (c.norm ? ' (' + c.norm + ')' : ''), where: T(c.where || stg.where || ''), how: T(c.how || ''), h: c.h || 1, nc: k.s === 'nc', r: k.r, d: k.d });
      });
      (stg.tables || []).forEach(function (t) {
        var si = t.cols.map(colOf).findIndex(function (c) { return c.type === 'sts'; }); if (si < 0) return;
        tableRows(t).forEach(function (r, i) {
          if (r[si] === TSTS[1] || r[si] === TSTS[4]) return;
          out.push({ id: t.id + ':' + i, n: stg.n, ref: stg.n + '.T' + (i + 1), what: linksTxt((t.what || 'Migrar') + ': ' + r[0] + (r[1] ? ' (' + r[1] + ' → ' + (r[2] || '?') + ')' : '')), why: T(t.why || 'Inventário consolidado sem evidência de migração'), where: T(r[2] || ''), how: linksTxt(r[3] || ''), h: 1, nc: r[si] === TSTS[3] });
        });
      });
      if (stg.diff) diffCalc(stg).forEach(function (x) {
        x.miss.forEach(function (m) { out.push({ id: 'diff:' + x.sec + ':' + m, n: stg.n, ref: stg.n + '.D', what: 'Recriar/migrar ' + T(x.l).toLowerCase() + ': ' + m, why: 'Existe no As-Is e não no As-Built (perda na migração)', where: '{{SRV2}} / {{SRV3}}', how: 'Comparar com a coleta da etapa 1 e repetir o passo da onda correspondente', h: 1, nc: true }); });
      });
    });
    out.forEach(function (p) { var e = s.plan[p.id] || {}; p.who = e.who != null ? e.who : (p.r || s.id.gp || ''); p.when = e.when != null ? e.when : (p.d || ''); p.cost = e.cost != null ? e.cost : (p.h + ' h'); p.where = T(e.where != null ? e.where : p.where); });
    return out;
  }
  function renderPlan(el) {
    var ps = pendencias(), s = st();
    el.innerHTML = '<div class="migbar"><label class="migchk"><input type="checkbox" data-act="planall"' + (s.planAll ? ' checked' : '') + '> mostrar também etapas não iniciadas</label><span><b>' + ps.length + '</b> ação(ões) abertas · <b class="bad">' + ps.filter(function (p) { return p.nc; }).length + '</b> não conformidade(s) · gerado a partir dos checklists, do inventário consolidado e da comparação As-Is × As-Built</span>' +
      '<button type="button" class="mbtn" data-act="doc" data-s="plano">📄 Gerar Plano de Ação (PDF)</button><button type="button" class="mbtn" data-act="csv">⬇ CSV</button></div>' +
      (ps.length ? '<div class="tw"><table class="tbl migedit mig5w"><thead><tr><th>Ref.</th><th>O quê (What)</th><th>Por quê (Why)</th><th>Onde (Where)</th><th>Quando (When)</th><th>Quem (Who)</th><th>Como (How)</th><th>Quanto (How much)</th></tr></thead><tbody>' +
        ps.map(function (p) {
          return '<tr class="' + (p.nc ? 's-nc' : '') + '"><td><a href="#proj-' + p.n + '">' + p.ref + '</a></td><td>' + esc(p.what) + '</td><td>' + esc(p.why) + '</td>' +
            '<td><input data-p="' + esc(p.id) + '" data-k="where" value="' + esc(p.where) + '"></td><td><input type="date" data-p="' + esc(p.id) + '" data-k="when" value="' + esc(p.when) + '"></td>' +
            '<td><input data-p="' + esc(p.id) + '" data-k="who" value="' + esc(p.who) + '"></td><td>' + esc(p.how) + '</td><td><input data-p="' + esc(p.id) + '" data-k="cost" value="' + esc(p.cost) + '" style="width:8ch"></td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="co tip"><span class="t">🎉 Sem pendências</span>Todos os itens estão conformes ou não se aplicam. Gere o dossiê completo para o encerramento.</div>');
    hy(el);
  }
  function planCsv() {
    var ps = pendencias(), L = [['Ref', 'What', 'Why', 'Where', 'When', 'Who', 'How', 'How much']];
    ps.forEach(function (p) { L.push([p.ref, p.what, p.why, p.where, br(p.when), p.who, p.how, p.cost]); });
    download('plano-acao-5w2h.csv', '﻿' + L.map(function (r) { return r.map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(';'); }).join('\r\n'), 'text/csv');
  }
  function download(name, text, type) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'application/octet-stream' })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* =================================================================
     Painel (gráficos) — progresso por etapa e status geral
     ================================================================= */
  function renderDash(el) {
    var d = def(), P = d.stages.map(progress), tot = { ok: 0, pend: 0, nc: 0, n: 0 };
    P.forEach(function (p) { tot.ok += p.ok; tot.pend += p.pend; tot.nc += p.nc; tot.n += p.n; });
    var W = 720, rh = 30, H = d.stages.length * rh + 40, bx = 250, bw = W - bx - 70;
    var bars = d.stages.map(function (stg, i) {
      var p = P[i], y = 24 + i * rh, w = bw * p.pct / 100, wn = bw * p.nc / Math.max(p.n, 1);
      return '<a href="#proj-' + stg.n + '"><text x="' + (bx - 10) + '" y="' + (y + 15) + '" text-anchor="end" class="t2">' + stg.n + ' · ' + esc(T(stg.t)) + '</text></a>' +
        '<rect x="' + bx + '" y="' + (y + 3) + '" width="' + bw + '" height="16" rx="8" class="mgtr"/>' +
        '<rect x="' + bx + '" y="' + (y + 3) + '" width="' + w.toFixed(1) + '" height="16" rx="8" class="mgok"><animate attributeName="width" from="0" to="' + w.toFixed(1) + '" dur="0.9s" fill="freeze"/></rect>' +
        (wn ? '<rect x="' + (bx + bw - wn).toFixed(1) + '" y="' + (y + 3) + '" width="' + wn.toFixed(1) + '" height="16" rx="8" class="mgnc"/>' : '') +
        '<text x="' + (bx + bw + 8) + '" y="' + (y + 15) + '" class="mono">' + p.pct + '%</text>';
    }).join('');
    var C = 2 * Math.PI * 52, seg = function (v, off, cls) { var l = tot.n ? C * v / tot.n : 0; return '<circle r="52" cx="70" cy="70" class="' + cls + '" stroke-dasharray="' + l.toFixed(1) + ' ' + C.toFixed(1) + '" stroke-dashoffset="' + (-off).toFixed(1) + '"/>'; };
    var lo = tot.n ? C * tot.ok / tot.n : 0, lp = tot.n ? C * tot.pend / tot.n : 0;
    var pct = tot.n ? Math.round(100 * tot.ok / tot.n) : 0;
    el.innerHTML = '<div class="migdash"><div class="migfig" data-fs="Progresso por etapa"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Progresso de cada etapa do projeto">' +
      '<text x="' + bx + '" y="14" class="t2">conforme ou N/A</text>' + bars + '</svg></div>' +
      '<div class="migfig" data-fs="Status geral do checklist"><svg viewBox="0 0 330 150" role="img" aria-label="Status geral: ' + pct + '% conforme">' +
      '<g transform="rotate(-90 70 70)" class="mgdon">' + seg(tot.ok, 0, 'd-ok') + seg(tot.pend, lo, 'd-pend') + seg(tot.nc, lo + lp, 'd-nc') + '</g>' +
      '<text x="70" y="76" text-anchor="middle" class="mgbig">' + pct + '%</text>' +
      '<g class="t2"><rect x="150" y="34" width="12" height="12" rx="3" class="mgok"/><text x="170" y="45">' + tot.ok + ' conforme / N/A</text>' +
      '<rect x="150" y="62" width="12" height="12" rx="3" class="mgtr2"/><text x="170" y="73">' + tot.pend + ' pendente(s)</text>' +
      '<rect x="150" y="90" width="12" height="12" rx="3" class="mgnc"/><text x="170" y="101">' + tot.nc + ' não conforme(s)</text></g></svg></div></div>';
    hy(el);
  }

  /* =================================================================
     Documento oficial (impressão / PDF)
     ================================================================= */
  function idLine() { var i = st().id; return [i.aluno || '(aluno não informado)', i.ra ? 'RA ' + i.ra : '', i.turma ? 'Turma ' + i.turma : ''].filter(Boolean).join(' · '); }
  function docShell(title, code, body, land) {
    var i = st().id, d = def();
    var wm = '<div class="mdwm" aria-hidden="true"><div>' + PROF + ' · ' + ORG + '</div><div>' + esc(i.aluno || '') + (i.ra ? ' · RA ' + esc(i.ra) : '') + '</div><div class="s">' + AVISO.toUpperCase() + '</div></div>';
    return '<div class="mdbar"><b>📄 ' + esc(title) + '</b><span>Use “Salvar como PDF” na janela de impressão. Marca d\'água e aviso saem em todas as páginas.</span><button type="button" class="mbtn" data-act="print">🖨️ Imprimir / Salvar PDF</button><button type="button" class="mbtn" data-act="close">✕ Fechar</button></div>' +
      '<div class="mdpaper' + (land ? ' land' : '') + '">' + wm + '<table class="mdpage"><thead><tr><td><div class="mdhd"><span><b>' + esc(i.empresa || 'Empresa (fictícia)') + '</b> · Projeto de Migração — ' + esc(T(d.title)) + '</span><span>' + esc(code) + ' · ' + esc(title) + '</span></div></td></tr></thead>' +
      '<tfoot><tr><td><div class="mdft"><span>' + esc(idLine()) + '</span><span>' + PROF + ' · ' + ORG + ' · ' + LIC + '</span><span class="av">' + AVISO + '</span></div></td></tr></tfoot>' +
      '<tbody><tr><td>' + body + '</td></tr></tbody></table></div>';
  }
  function cover(title, code, ver, desc) {
    var i = st().id, d = def();
    return '<section class="mdcover"><div class="mdlogo">' + esc((i.empresa || 'EMPRESA').split(' ')[0].toUpperCase()) + '</div>' +
      '<div class="mdkick">Projeto de Migração de Infraestrutura</div><h1>' + esc(title) + '</h1><p class="mdsub">' + esc(T(d.title)) + '</p>' +
      '<table class="mdtbl mdmeta"><tr><th>Código</th><td>' + esc(code) + '</td><th>Versão</th><td>' + esc(ver) + '</td></tr>' +
      '<tr><th>Empresa</th><td>' + esc(i.empresa || '—') + '</td><th>Data</th><td>' + br(hoje()) + '</td></tr>' +
      '<tr><th>Elaborado por</th><td>' + esc(idLine()) + '</td><th>Classificação</th><td>Interno — uso didático</td></tr>' +
      '<tr><th>Revisão técnica</th><td>' + PROF + ' (' + ORG + ')</td><th>Aprovação</th><td>' + esc(i.sponsor || '—') + '</td></tr></table>' +
      (desc ? '<p class="mdlead">' + rich(desc) + '</p>' : '') + '</section>';
  }
  function bumpVer(key, desc) {
    var s = st(), v = s.ver[key] || { n: 0, h: [] }; v.n++; var tag = '1.' + (v.n - 1);
    v.h.push({ v: tag, d: hoje(), a: s.id.aluno || '', x: desc }); v.h = v.h.slice(-6); s.ver[key] = v; save(true); return v;
  }
  function verTbl(v) { return '<h2>Controle de versões</h2><table class="mdtbl"><thead><tr><th>Versão</th><th>Data</th><th>Autor</th><th>Descrição</th></tr></thead><tbody>' + v.h.map(function (h) { return '<tr><td>' + h.v + '</td><td>' + br(h.d) + '</td><td>' + esc(h.a) + '</td><td>' + esc(h.x) + '</td></tr>'; }).join('') + '</tbody></table>'; }
  function normsTbl(codes) {
    var N = def().norms; codes = codes || []; if (!codes.length) return '';
    return '<h2>Referências normativas</h2><table class="mdtbl"><thead><tr><th>Referência</th><th>Por que se aplica aqui</th></tr></thead><tbody>' +
      codes.map(function (c) { var n = N[c] || { n: c, d: '' }; return '<tr><td><b>' + esc(n.n) + '</b></td><td>' + rich(n.d) + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  function stageBody(stg, num) {
    var s = st(), h = '', sec = 0, P = num ? num + '.' : '';
    h += '<h2>' + P + (++sec) + ' Objetivo</h2><p>' + rich(stg.obj) + '</p>';
    if (stg.norms) h += normsTbl(stg.norms).replace('<h2>Referências normativas</h2>', '<h2>' + P + (++sec) + ' Referências normativas</h2>');
    if (stg.fields && stg.fields.length) h += '<h2>' + P + (++sec) + ' Informações</h2><table class="mdtbl mdkv">' + stg.fields.map(function (f) { var v = fval(f); return '<tr><th>' + rich(f.l) + '</th><td>' + (v ? esc(f.type === 'date' ? br(v) : v).replace(/\n/g, '<br>') : '<span class="mdempty">não preenchido</span>') + '</td></tr>'; }).join('') + '</table>';
    (stg.tables || []).forEach(function (t) {
      var cols = t.cols.map(colOf), rows = tableRows(t).filter(function (r) { return r.some(function (v) { return v; }); });
      h += '<h2>' + P + (++sec) + ' ' + esc(T(t.l)) + '</h2>' + (rows.length ? '<table class="mdtbl"><thead><tr>' + cols.map(function (c) { return '<th>' + esc(T(c.l)) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.map(function (r) { return '<tr>' + cols.map(function (c, j) { return '<td>' + esc(linksTxt(r[j] || '')) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' : '<p class="mdempty">Sem registros.</p>');
    });
    if (stg.uploads && stg.uploads.length) {
      h += '<h2>' + P + (++sec) + ' Evidências de coleta</h2><table class="mdtbl"><thead><tr><th>Arquivo</th><th>Tamanho</th><th>Carregado em</th><th>Seções (registros)</th><th>SHA-256</th></tr></thead><tbody>';
      var any = false;
      stg.uploads.forEach(function (u) { (UP[u.slot] || []).forEach(function (f) { any = true; var p = f.p || parse(f.text); h += '<tr><td>' + esc(f.name) + '</td><td>' + (f.size / 1024).toFixed(1) + ' KB</td><td>' + esc(f.when) + '</td><td>' + Object.keys(p).map(function (k) { return k + ' (' + p[k].rows.length + ')'; }).join(', ') + '</td><td class="mdhash">' + esc(f.sha || '—') + '</td></tr>'; }); });
      h += (any ? '' : '<tr><td colspan="5" class="mdempty">Nenhum arquivo de coleta carregado.</td></tr>') + '</tbody></table>';
      stg.uploads.forEach(function (u) {
        if (!u.show) return; var A = secs(u.slot);
        u.show.forEach(function (x) {
          var r = (A[x.sec] || {}).rows || []; if (!r.length) return;
          var cols = (x.cols || Object.keys(r[0]).filter(function (k) { return k !== '_src'; })).slice(0, 7);
          h += '<h3>' + esc(T(x.l)) + ' <small>(' + x.sec + ', ' + r.length + ')</small></h3><table class="mdtbl mdsm"><thead><tr><th>Origem</th>' + cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
            r.slice(0, x.max || 60).map(function (o) { return '<tr><td>' + esc(String(o._src || '').replace(/\.txt$/, '')) + '</td>' + cols.map(function (c) { return '<td>' + esc(o[c]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' + (r.length > (x.max || 60) ? '<p class="mdempty">… ' + (r.length - (x.max || 60)) + ' linha(s) omitidas; o arquivo completo é a evidência.</p>' : '');
        });
      });
    }
    if (stg.diff) {
      h += '<h2>' + P + (++sec) + ' Comparação As-Is × As-Built</h2><table class="mdtbl"><thead><tr><th>Item</th><th>Antes</th><th>Depois</th><th>Faltando no destino</th></tr></thead><tbody>' +
        diffCalc(stg).map(function (x) { return '<tr><td>' + esc(T(x.l)) + '</td><td>' + x.a + '</td><td>' + x.b + '</td><td>' + (x.noData ? 'sem dados' : x.miss.length ? esc(x.miss.join(', ')) : '✅ nada') + '</td></tr>'; }).join('') + '</tbody></table>';
    }
    h += '<h2>' + P + (++sec) + ' Checklist de conformidade</h2><table class="mdtbl"><thead><tr><th>#</th><th>Item</th><th>Status</th><th>Responsável</th><th>Prazo</th><th>Evidência</th></tr></thead><tbody>' +
      stg.ck.map(function (c, i) { var k = s.ck[c.id] || {}, lab = (STS.filter(function (o) { return o[0] === (k.s || ''); })[0] || STS[0])[1]; return '<tr class="s-' + (k.s || 'none') + '"><td>' + stg.n + '.' + (i + 1) + '</td><td>' + rich(c.t) + (c.norm ? '<br><small>' + esc(c.norm) + '</small>' : '') + '</td><td>' + (k.s ? lab : '⏳ Não avaliado') + '</td><td>' + esc(k.r || '') + '</td><td>' + br(k.d) + '</td><td>' + esc(k.e || '') + '</td></tr>'; }).join('') + '</tbody></table>';
    var p = progress(stg);
    h += '<p class="mdres">Resultado da etapa: <b>' + p.pct + '%</b> conforme · ' + p.pend + ' pendente(s) · ' + p.nc + ' não conforme(s). ' + (p.pct === 100 ? 'Etapa apta a seguir (gate aprovado).' : 'Pendências tratadas no Plano de Ação 5W2H (' + esc(def().planCode) + ').') + '</p>';
    return h;
  }
  function signs() {
    var i = st().id;
    return '<h2>Aprovações</h2><div class="mdsign"><div><i></i>Elaborado por<br><b>' + esc(i.aluno || '') + '</b></div><div><i></i>Revisão técnica<br><b>' + PROF + '</b></div><div><i></i>Aprovação<br><b>' + esc(i.sponsor || '') + '</b></div></div>';
  }
  function planBody() {
    var ps = pendencias();
    return '<h2>Plano de Ação 5W2H</h2><p>Ações abertas geradas automaticamente a partir dos itens pendentes ou não conformes de todas as etapas, do inventário consolidado e da comparação As-Is × As-Built. Ciclo PDCA: cada ação concluída volta ao checklist como evidência (Check) e o plano é reemitido (Act).</p>' +
      (ps.length ? '<table class="mdtbl mdsm"><thead><tr><th>Ref.</th><th>O quê</th><th>Por quê</th><th>Onde</th><th>Quando</th><th>Quem</th><th>Como</th><th>Quanto</th></tr></thead><tbody>' +
        ps.map(function (p) { return '<tr class="' + (p.nc ? 's-nc' : '') + '"><td>' + p.ref + '</td><td>' + esc(p.what) + '</td><td>' + esc(p.why) + '</td><td>' + esc(p.where) + '</td><td>' + br(p.when) + '</td><td>' + esc(p.who) + '</td><td>' + esc(p.how) + '</td><td>' + esc(p.cost) + '</td></tr>'; }).join('') + '</tbody></table>' : '<p><b>Nenhuma ação aberta.</b> Todos os itens estão conformes ou não se aplicam.</p>');
  }
  function openDoc(which) {
    var d = def(), html, title, code, land = false, desc;
    if (which === 'plano') { title = 'Plano de Ação 5W2H'; code = d.planCode; land = true; var v = bumpVer('plano', 'Emissão do plano de ação'); html = cover(title, code, v.h[v.h.length - 1].v) + verTbl(v) + planBody() + signs(); }
    else if (which === 'dossie') {
      title = 'Dossiê do Projeto de Migração'; code = d.dossieCode; var v2 = bumpVer('dossie', 'Dossiê consolidado (todas as etapas)');
      html = cover(title, code, v2.h[v2.h.length - 1].v, d.dossieDesc) + verTbl(v2) + '<h2>Sumário</h2><ol class="mdtoc">' + d.stages.map(function (stg) { return '<li>' + esc(T(stg.doc)) + ' <small>(' + stg.code + ')</small></li>'; }).join('') + '<li>Plano de Ação 5W2H <small>(' + d.planCode + ')</small></li></ol>' +
        d.stages.map(function (stg) { return '<section class="mdbreak"><h1 class="mdh1">' + stg.n + '. ' + esc(T(stg.doc)) + '</h1>' + stageBody(stg, stg.n) + '</section>'; }).join('') +
        '<section class="mdbreak">' + planBody() + '</section>' + signs();
    } else {
      var stg = d.byN[which]; title = T(stg.doc); code = stg.code; desc = stg.lead; var v3 = bumpVer('s' + stg.n, 'Emissão a partir do curso');
      html = cover(title, code, v3.h[v3.h.length - 1].v, desc) + verTbl(v3) + stageBody(stg) + signs();
    }
    if (!st().id.aluno) toast('⚠️ Preencha a identificação (aba 📋 Projeto) — ela sai em todas as páginas.');
    var o = q('#migdoc'); if (!o) { o = document.createElement('div'); o.id = 'migdoc'; document.body.appendChild(o); }
    o.innerHTML = docShell(title, code, html, land); o.className = 'on';
    document.body.classList.add('migopen');
  }
  function closeDoc() { var o = q('#migdoc'); if (o) { o.className = ''; o.innerHTML = ''; } document.body.classList.remove('migopen', 'migprint'); }
  function printDoc() {
    document.body.classList.add('migprint');
    var land = q('#migdoc .mdpaper.land'), sty = q('#migpage');
    if (!sty) { sty = document.createElement('style'); sty.id = 'migpage'; document.head.appendChild(sty); }
    sty.textContent = '@page{size:A4 ' + (land ? 'landscape' : 'portrait') + ';margin:14mm 12mm 16mm;@bottom-right{content:"Página " counter(page) " de " counter(pages);font:8pt sans-serif;color:#555}@bottom-left{content:"' + AVISO + '";font:7pt sans-serif;color:#777}}';
    setTimeout(function () { window.print(); }, 60);
  }
  window.addEventListener('afterprint', function () { document.body.classList.remove('migprint'); });

  /* =================================================================
     Eventos (delegação única no documento)
     ================================================================= */
  function stageOf(el) { var m = el.closest('.migform'); return m ? def().byN[m.getAttribute('data-stage')] : null; }
  function tableDef(id) { var r = null; def().stages.forEach(function (s) { (s.tables || []).forEach(function (t) { if (t.id === id) r = t; }); }); return r; }
  function refresh() {
    qq('.migform').forEach(renderStage); qq('.migplan').forEach(renderPlan); qq('.migdashw').forEach(renderDash); paintSummaries();
  }
  function paintSummaries() {
    var d = def(); if (!d) return;
    qq('.migsum').forEach(function (el) {
      var stg = d.byN[el.getAttribute('data-stage')]; if (!stg) return; var p = progress(stg);
      el.innerHTML = '<span class="migpb sm"><i style="width:' + p.pct + '%"></i></span> ' + p.pct + '%';
    });
  }
  function readFiles(slot, files, cb) {
    var list = [].slice.call(files || []), left = list.length; if (!left) return;
    list.forEach(function (f) {
      if (f.size > 8 * 1024 * 1024) { toast('⚠️ ' + f.name + ' tem mais de 8 MB: envie só o arquivo .txt da coleta'); if (!--left) cb(); return; }
      var r = new FileReader();
      r.onload = function () {
        var text = String(r.result);
        sha(text).then(function (h) {
          var u = { slot: slot, name: f.name, size: f.size, when: new Date().toLocaleString('pt-BR'), text: text, sha: h };
          u.p = parse(text); return putUpload(u);
        }).then(function () { if (!--left) cb(); });
      };
      r.readAsText(f, 'utf-8');
    });
  }
  /* mapeamento coluna a coluna: 'Campo' · '=texto fixo' · '_src' (arquivo) · 'modelo {Campo} {Outro}' */
  function cell(m, o) {
    if (m === '_src') return String(o._src || '').replace(/\.txt$/, '');
    if (m.charAt(0) === '=') return T(m.slice(1));
    if (m.indexOf('{') >= 0) return m.replace(/\{(\w+)\}/g, function (x, k) { return o[k] == null ? '' : String(o[k]); }).replace(/\s+/g, ' ').trim();
    return o[m] == null ? '' : String(o[m]);
  }
  function fill(t) {
    var src = [].concat(t.from), rows = [];
    src.forEach(function (f) { var A = secs(f.slot)[f.sec]; if (A) A.rows.forEach(function (o) { rows.push(f.map.map(function (m) { return cell(m, o); })); }); });
    if (!rows.length) { toast('Nenhum dado de ' + src.map(function (f) { return f.sec; }).join('/') + ' nas coletas desta etapa'); return; }
    var old = tableRows(t).filter(function (r) { return r.some(function (v) { return v; }); });
    if (old.length && !window.confirm('Substituir as ' + old.length + ' linha(s) atuais pelas ' + rows.length + ' da coleta?')) return;
    st().t[t.id] = rows; save(true); refresh(); toast('⬆ ' + rows.length + ' linha(s) preenchidas pela coleta');
  }
  function bind() {
    document.addEventListener('input', function (ev) {
      var t = ev.target, s;
      if (!t.closest || !(t.closest('.migform') || t.closest('.migplan'))) return;
      s = st();
      if (t.dataset.f) {
        var fd = fieldById(t.dataset.f), prev = fd ? fval(fd) : null;
        s.f[t.dataset.f] = t.value; save();
        if (t.tagName === 'SELECT' && prev !== t.value) depChanged(t.dataset.f, prev, t.value);
      }
      else if (t.dataset.ck) { ckState(t.dataset.ck)[t.dataset.k] = t.value; save(); if (t.dataset.k === 's') { var tr = t.closest('tr'); tr.className = 's-' + (t.value || 'none'); } }
      else if (t.dataset.p) { (s.plan[t.dataset.p] = s.plan[t.dataset.p] || {})[t.dataset.k] = t.value; save(); }
      else if (t.dataset.r != null) { var box = t.closest('.migtbl'), td = tableDef(box.dataset.t), rows = tableRows(td); rows[+t.dataset.r][+t.dataset.c] = t.value; s.t[td.id] = rows; save(); }
    });
    document.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t.dataset && t.dataset.act === 'planall') { st().planAll = t.checked; save(true); qq('.migplan').forEach(renderPlan); return; }
      if (t.dataset && t.dataset.act === 'up') { readFiles(t.dataset.slot, t.files, refresh); t.value = ''; }
      else if (t.dataset && t.dataset.act === 'import') {
        var f = t.files[0]; if (!f) return; var r = new FileReader();
        r.onload = function () {
          try {
            var o = JSON.parse(r.result); if (o.course !== def().course) throw new Error('arquivo de outro curso');
            S = o.state; ['id', 'f', 't', 'ck', 'plan', 'ver'].forEach(function (k) { S[k] = S[k] || {}; }); save(true);
            Promise.all((o.uploads || []).map(function (u) { u.p = null; return putUpload(u); })).then(function () { qq('.migid').forEach(renderId); refresh(); toast('📂 Projeto importado'); });
          } catch (e) { toast('⚠️ Não é um projeto válido: ' + e.message); }
        };
        r.readAsText(f); t.value = '';
      }
      else if (t.closest && t.closest('.migform, .migplan') && t.tagName === 'SELECT') { paintSummaries(); if (t.closest('.migform')) { var st2 = stageOf(t); var bar = q('.migbar', t.closest('.migform')); if (bar && st2) { var p = progress(st2); q('.migpb i', bar).style.width = p.pct + '%'; } } }
    });
    document.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-act]'); if (!b || b.tagName === 'INPUT') return;
      var a = b.dataset.act;
      if (a === 'doc') openDoc(b.dataset.s);
      else if (a === 'dossie') openDoc('dossie');
      else if (a === 'print') printDoc();
      else if (a === 'close') closeDoc();
      else if (a === 'auto') applyAuto(b.dataset.s);
      else if (a === 'csv') planCsv();
      else if (a === 'diff') { refresh(); toast('🔍 Comparação atualizada'); }
      else if (a === 'fill') fill(tableDef(b.dataset.t));
      else if (a === 'addrow') { var td = tableDef(b.dataset.t), rows = tableRows(td); rows.push(td.cols.map(function () { return ''; })); st().t[td.id] = rows; save(true); refresh(); }
      else if (a === 'delrow') { var td2 = tableDef(b.dataset.t), r2 = tableRows(td2); r2.splice(+b.dataset.r, 1); st().t[td2.id] = r2; save(true); refresh(); }
      else if (a === 'delup') { delUpload(b.dataset.slot, b.dataset.n).then(refresh); }
      else if (a === 'example') fillExample(b.dataset.s);
      else if (a === 'depreset') { delete st().f[b.dataset.f]; save(); var fe = document.querySelector('.migform [data-f="' + b.dataset.f + '"]'), fd2 = fieldById(b.dataset.f); if (fe && fd2) fe.value = fdef(fd2); b.closest('.migdep').remove(); toast('↺ Texto da estratégia aplicado'); }
      else if (a === 'pasteopen') { var pb = b.closest('.migup').querySelector('.migpaste'); pb.hidden = !pb.hidden; if (!pb.hidden) pb.querySelector('textarea').focus(); }
      else if (a === 'pasteadd') {
        var box = b.closest('.migpaste'), ta = box.querySelector('textarea'), txt = ta.value;
        if (!/^###\s/m.test(txt)) { toast('⚠️ O texto colado não tem seções ### — copie o arquivo inteiro, do começo ao fim'); return; }
        var tg = /MIG-\d+-[A-Za-z]+[\w]*/.exec(txt), nm = (tg ? tg[0] + '-' : '') + 'colado-' + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '') + '.txt';
        readFiles(b.dataset.slot, [new File([txt], nm, { type: 'text/plain' })], refresh); ta.value = ''; box.hidden = true;
      }
      else if (a === 'view') {
        var f = (UP[b.dataset.slot] || []).filter(function (x) { return x.name === b.dataset.n; })[0]; if (!f) return;
        var o = q('#migdoc'); if (!o) { o = document.createElement('div'); o.id = 'migdoc'; document.body.appendChild(o); }
        o.innerHTML = '<div class="mdbar"><b>👁 ' + esc(f.name) + '</b><span>SHA-256 ' + esc(f.sha || '') + '</span><button type="button" class="mbtn" data-act="close">✕ Fechar</button></div><pre class="mdraw">' + esc(f.text) + '</pre>';
        o.className = 'on'; document.body.classList.add('migopen');
      }
      else if (a === 'export') {
        var all = []; Object.keys(UP).forEach(function (k) { UP[k].forEach(function (u) { all.push({ slot: u.slot, name: u.name, size: u.size, when: u.when, text: u.text, sha: u.sha }); }); });
        download('projeto-migracao-' + def().course + '-' + (st().id.ra || 'aluno') + '-' + hoje() + '.json', JSON.stringify({ course: def().course, exported: new Date().toISOString(), by: PROF + ' · ' + ORG, state: st(), uploads: all }), 'application/json');
      }
      else if (a === 'reset') {
        if (!window.confirm('Apagar TODO o projeto deste navegador (campos, checklists e arquivos de coleta)? Exporte antes se quiser guardar.')) return;
        S = null; try { localStorage.removeItem(KEY); } catch (e) { }
        tx('readwrite', function (o) { var pre = def().course + ':'; Object.keys(UP).forEach(function (k) { UP[k].forEach(function (u) { o.delete(upKey(u.slot, u.name)); }); }); return pre; }).catch(function () { }).then(function () { UP = {}; qq('.migid').forEach(renderId); refresh(); });
      }
    });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && document.body.classList.contains('migopen')) closeDoc(); });
    // arrastar e soltar arquivos de coleta
    document.addEventListener('dragover', function (ev) { var z = ev.target.closest && ev.target.closest('.migdrop'); if (z) { ev.preventDefault(); z.classList.add('over'); } });
    document.addEventListener('dragleave', function (ev) { var z = ev.target.closest && ev.target.closest('.migdrop'); if (z) z.classList.remove('over'); });
    document.addEventListener('drop', function (ev) { var z = ev.target.closest && ev.target.closest('.migdrop'); if (!z) return; ev.preventDefault(); z.classList.remove('over'); readFiles(z.dataset.slot, ev.dataTransfer.files, refresh); });
  }

  /* =================================================================
     Ciclo de vida: hydrate(root) é chamado no início e a cada lição carregada
     ================================================================= */
  var ready = null, bound = false;
  function hydrate(root) {
    if (!def()) return;
    if (!bound) { bind(); bound = true; }
    if (!ready) ready = loadUploads();
    ready.then(function () {
      qq('.migid', root).forEach(renderId);
      qq('.migform', root).forEach(renderStage);
      qq('.migplan', root).forEach(renderPlan);
      qq('.migdashw', root).forEach(renderDash);
      paintSummaries();
    });
  }
  /* espera o motor do curso (tokens da bancada) terminar de iniciar */
  function init() { setTimeout(function () { hydrate(document); }, 0); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  // ao voltar para uma página do projeto, redesenha com os dados atuais (outra aba pode ter mudado o checklist)
  window.addEventListener('hashchange', function () { if (/^#(proj|projeto)/.test(location.hash) && ready) setTimeout(function () { var v = q('article.view.on') || document; qq('.migform', v).forEach(renderStage); qq('.migplan', v).forEach(renderPlan); qq('.migdashw', v).forEach(renderDash); paintSummaries(); }, 0); });
  return { hydrate: hydrate, refresh: refresh, open: openDoc, parse: parse, pendencias: pendencias };
})();

/* ===== Reportar erro / sugerir melhoria (GitHub Issues) — comum aos dois cursos =====
 * Botão fixo "✍️ Reportar" + formulário que já anota curso, lição, bloco e navegador.
 * O endereço do repositório fica numa linha do index.html: <meta name="lab-repo" content="usuario/repositorio">.
 * Sem repositório configurado (ou sem internet), o texto é copiado para colar no GitHub depois.
 * © 2026 Prof. Daniel Santos · Grupo Iconne · CC BY-NC-SA 4.0                                   */
(function () {
  'use strict';
  var last = '';
  function q(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function repo() { var m = q('meta[name="lab-repo"]'); return m ? m.getAttribute('content').trim() : ''; }
  function course() { return /Linux/i.test(document.title) || q('#distroBtn') ? 'Linux Server na Prática' : 'Windows Server na Prática'; }
  function view() { var v = q('article.view.on'); return v ? ((v.getAttribute('data-n') ? v.getAttribute('data-n') + ' — ' : '') + (v.getAttribute('data-nav') || v.getAttribute('data-h'))) : ''; }
  // guarda o último bloco de código em que o aluno clicou ou selecionou texto
  document.addEventListener('mouseup', function (ev) {
    var p = ev.target.closest && ev.target.closest('pre[data-l], .stp, .migform, .story');
    if (p) last = p.getAttribute('data-l') || p.getAttribute('data-fs') || p.className;
  });
  var TYPES = { erro: ['🐞 Erro', 'erro.yml', 'erro'], sugestao: ['💡 Sugestão de melhoria', 'sugestao.yml', 'melhoria'], correcao: ['✏️ Correção de texto ou comando', 'correcao.yml', 'correcao'] };
  function body(f) {
    return '**Curso:** ' + course() + '\n**Lição:** ' + f.licao + '\n**Bloco/etapa:** ' + (f.bloco || '—') + '\n\n### O que aconteceu\n' + f.desc +
      (f.esp ? '\n\n### O que eu esperava\n' + f.esp : '') + (f.sel ? '\n\n### Trecho citado\n```\n' + f.sel + '\n```' : '') +
      '\n\n---\nNavegador: ' + navigator.userAgent + '\nPágina: ' + location.hash + '\n_Enviado pelo botão 🐙 Reportar no GitHub do material (Prof. Daniel Santos · Grupo Iconne)._';
  }
  function open(tipo) {
    var sel = String(window.getSelection ? window.getSelection() : '').trim().slice(0, 800);
    var o = q('#issuebox'); if (!o) { o = document.createElement('div'); o.id = 'issuebox'; document.body.appendChild(o); }
    o.innerHTML = '<div class="ibx" role="dialog" aria-label="Reportar erro ou sugerir melhoria"><div class="ibh"><b>✍️ Reportar ou sugerir</b><button type="button" class="mbtn" data-i="x">✕</button></div>' +
      '<label>Tipo<select data-f="tipo">' + Object.keys(TYPES).map(function (k) { return '<option value="' + k + '"' + (k === tipo ? ' selected' : '') + '>' + TYPES[k][0] + '</option>'; }).join('') + '</select></label>' +
      '<label>Título (curto)<input data-f="titulo" placeholder="Ex.: Etapa 3 da L12 falha no Rocky com erro de SELinux"></label>' +
      '<label>Lição<input data-f="licao" value="' + esc(view()) + '"></label>' +
      '<label>Bloco / etapa<input data-f="bloco" value="' + esc(last) + '"></label>' +
      '<label>O que aconteceu (mensagem de erro, o que você fez)<textarea data-f="desc" rows="4"></textarea></label>' +
      '<label>O que você esperava (ou a sua sugestão)<textarea data-f="esp" rows="2"></textarea></label>' +
      (sel ? '<label>Trecho selecionado<textarea data-f="sel" rows="2">' + esc(sel) + '</textarea></label>' : '') +
      '<p class="ibn">Não coloque senhas, nomes de colegas ou dados pessoais. ' + (repo() ? 'Abre o GitHub com tudo preenchido: confira e clique em <b>Submit new issue</b>.' : 'O repositório ainda não foi configurado: o texto vai para a área de transferência para você colar numa Issue.') + ' <a href="#issues">Como funciona</a></p>' +
      '<div class="ibb"><button type="button" class="mbtn" data-i="copy">📋 Copiar texto</button>' + (repo() ? '<button type="button" class="mbtn on" data-i="gh">🐙 Abrir no GitHub</button>' : '') + '</div></div>';
    o.className = 'on';
    var t = q('[data-f="titulo"]', o); if (t) t.focus();
  }
  function read(o) { var f = {}; Array.prototype.forEach.call(o.querySelectorAll('[data-f]'), function (e) { f[e.getAttribute('data-f')] = e.value.trim(); }); return f; }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(function () { fallback(text); });
    fallback(text);
    function fallback(t) { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) { } a.remove(); }
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-i], #issuebtn, [data-act="issue"]'); if (!b) return;
    if (b.id === 'issuebtn' || b.getAttribute('data-act') === 'issue') { open(b.getAttribute('data-tipo') || 'erro'); return; }
    var o = q('#issuebox'), a = b.getAttribute('data-i'); if (!o) return;
    if (a === 'x') { o.className = ''; return; }
    var f = read(o); if (!f.desc && a !== 'x') { q('[data-f="desc"]', o).focus(); return; }
    var T = TYPES[f.tipo] || TYPES.erro, title = (f.titulo || f.desc.slice(0, 70)), text = body(f);
    if (a === 'copy') { copy('# ' + title + '\n\n' + text); b.textContent = '✅ Copiado'; }
    if (a === 'gh') {
      var u = 'https://github.com/' + repo() + '/issues/new?template=' + encodeURIComponent(T[1]) + '&labels=' + encodeURIComponent(T[2]) +
        '&title=' + encodeURIComponent('[' + (f.licao.split(' — ')[0] || 'Geral') + '] ' + title) +
        '&curso=' + encodeURIComponent(course()) + '&licao=' + encodeURIComponent(f.licao) + '&bloco=' + encodeURIComponent(f.bloco) +
        '&descricao=' + encodeURIComponent(text).slice(0, 6000);
      window.open(u, '_blank', 'noopener');
    }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { var o = q('#issuebox'); if (o) o.className = ''; } });
  function addBtn() {   /* na barra do topo, ao lado da bancada: não cobre texto nem os créditos */
    if (q('#issuebtn')) return; var b = document.createElement('button'); b.id = 'issuebtn'; b.type = 'button'; b.title = 'Reportar erro ou sugerir melhoria (GitHub Issues)'; b.innerHTML = '🐙 <span>Reportar no GitHub</span>';
    var top = q('header.top'), theme = top && q('#themeBtn', top);
    if (top) { b.className = 'chip intop'; top.insertBefore(b, theme || null); } else document.body.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addBtn); else addBtn();
})();

window.FIXDATA = {"q":[["Por que o SSH fica na 22 <b>e</b> na {{GPORT}} durante a troca?",["Por desempenho","Para não fechar a porta por onde você entrou antes de testar a nova","Porque o Ubuntu exige","Para o firewall aprender"],1,"Teste a porta nova numa outra janela; só depois feche a antiga (Etapa D).","AR"],["No Ubuntu 26.04 você mudou o Port e reiniciou o ssh.service, mas a porta não mudou. O que faltou?",["Reiniciar a VM","Desligar o ufw","Um drop-in em /etc/systemd/system/ssh.socket.d/ com ListenStream= vazio + a porta nova, depois daemon-reload e restart ssh.socket","semanage port"],2,"No Ubuntu 24.04/26.04 quem abre a porta é o ssh.socket (ativação por socket). A porta vai no drop-in do socket; o ListenStream= vazio apaga a 22 herdada.","AR"],["No Rocky, o sshd não sobe depois de “Port {{GPORT}}”. Causa mais provável?",["SELinux: a porta não é ssh_port_t","Falta o ufw","O Rocky não aceita portas acima de 1024","O VirtualBox bloqueou"],0,"semanage port -a -t ssh_port_t -p tcp {{GPORT}}.","AR"],["Por que conferir o grupo sudo/wheel antes de bloquear o root no SSH?",["Para o SSH ficar mais rápido","Porque o root não existe","Porque o firewall pede","Sem um usuário administrador, ninguém mais consegue administrar a VM pelo SSH"],3,"Com o root bloqueado, quem administra é o seu usuário via sudo.","AR"],["Por que cada VM tem a sua própria Rede NAT no curso?",["Porque o VirtualBox só aceita uma VM por Rede NAT","Para cada regra de porta apontar para uma VM só, com o mesmo IP interno em todas","Para a VM ficar mais rápida","Porque a Rede Interna exige"],1,"Com uma Rede NAT por VM, todas usam o mesmo IP interno ({{GIP}}) e a regra muda só na porta do seu PC: uma regra, um destino, sem confusão.","AR"],["A regra de encaminhamento escuta em 127.0.0.1 e não no IP do seu PC. Qual a consequência?",["Ninguém da rede da escola alcança a sua VM por essa porta","A conexão fica mais lenta","Só funciona com cabo","A VM perde a internet"],0,"Loopback só é alcançável de dentro do próprio PC: a VM fica acessível para você e invisível para a rede da sala.","AR"],["Por que o SSH do curso aceita só chave e não senha?",["Chave é mais rápida de digitar","Senha pode ser adivinhada por força bruta; a chave privada nunca sai do seu PC","O Samba exige","O VirtualBox não repassa senhas"],1,"Autenticação por chave elimina o ataque de dicionário contra o SSH e não envia segredo nenhum pela rede.","AR"],["O que significa iniciar a VM \"sem interface\" (headless)?",["Ela roda sem rede","Ela roda em segundo plano, sem janela, e você administra só pelo acesso remoto","Ela não consegue ser desligada","Ela usa menos disco"],1,"Headless economiza recursos do PC e treina o hábito de produção: servidor não tem monitor.","AR"],["Por que o /etc/hosts do DC não pode ter “127.0.1.1 {{SRV1}}”?",["Porque o Linux não aceita 127.0.1.1","Porque o provisionamento e o Kerberos resolveriam o nome do DC para o loopback, e os registros/serviços sairiam com o IP errado","Porque o Windows exige","Porque o SSH para de funcionar"],1,"O Samba usa o IP do próprio nome em vários pontos do provisionamento. O nome precisa resolver para {{IP1}}.","L0"],["Como a Etapa 2 decide qual placa é a NAT?",["Pelo nome enp0s3","Pela primeira placa da lista","Pela placa que tem a rota padrão e IP 10.0.x","Pelo MAC"],2,"Nome e ordem podem variar. Rota padrão + 10.0.x é o que define a NAT neste laboratório.","L0"],["O que acontece se uma linha <code>require</code> falhar no meio de um bloco?",["O bloco para ali (o subshell encerra) e a sua sessão SSH continua","O servidor reinicia","O bloco ignora e segue","A sessão SSH cai"],0,"exige chama parar, que faz exit — mas só do subshell ( … ).","L0"],["Para que serve o /etc/lab/lab.env?",["Guardar senhas do domínio","Guardar os seus nomes, IPs e escolhas para todos os blocos usarem as mesmas variáveis","Substituir o /etc/hosts","Configurar o DHCP"],1,"Os blocos leem <code>$MY_NAME</code>, <code>$MY_IP</code>, <code>$DOM</code>… do lab.env: você digita seus dados uma vez e nenhum bloco precisa ser editado.","L0"],["O comando <code>hostname -f</code> deve mostrar:",["Só o nome curto","O nome completo (FQDN), ex.: {{SRV1}}.{{DOM}}","O IP","O nome da VM no VirtualBox"],1,"O Samba e o Kerberos dependem do FQDN correto. Ele vem do /etc/hosts com o IP da LAN antes do nome.","L0"],["Por que desligar o systemd-timesyncd quando o chrony assume?",["Porque gasta memória","Dois serviços disputando o relógio se atrapalham; um só deve mandar","O chrony não funciona com ele ligado","Porque o Samba exige"],1,"Um único serviço de hora evita correções conflitantes. No DC, o chrony ainda assina a hora para os clientes (ntp_signd).","L0"],["Qual placa recebe o IP fixo do servidor?",["A NAT","A LAN (Rede Interna), sem gateway","As duas","Nenhuma"],1,"A LAN tem IP fixo e é a rede do domínio; a NAT continua no DHCP do VirtualBox para a internet e para o seu SSH.","L0"],["Qual o equivalente do Install-ADDSForest no Samba?",["samba-tool domain join","apt install samba","samba-tool domain provision","systemctl start samba"],2,"provision cria a floresta/domínio; join adiciona um DC a um domínio existente (L10).","L1"],["Por que <code>bind interfaces only = yes</code> com <code>interfaces = lo {{IFLAN}}</code>?",["Para o Samba ficar mais rápido","Para o DC não escutar nem se registrar pela placa NAT (problema de DC multihomed)","Porque o Kerberos exige","Para o SSH funcionar"],1,"Sem isso o DC atenderia e se anunciaria também pelo IP 10.0.x, que os clientes não alcançam.","L1"],["Você está na rota BIND9 e cola um bloco marcado “DNS interno”. O que acontece?",["O named é desinstalado","O domínio é reprovisionado","Nada, porque os blocos são iguais","exige_dns para o bloco antes de qualquer mudança"],3,"A trava está no servidor (lab.env + smb.conf), não só na página.","L1"],["No Rocky, por que bloquear os pacotes samba* dos repositórios baseos/appstream?",["Para um dnf upgrade não trocar o Samba recompilado (com DC) pelo da distro (sem DC)","Porque eles têm vírus","Para economizar disco","Porque o EPEL exige"],0,"Sem o bloqueio, a próxima atualização removeria o samba-dc por dependência quebrada.","L1"],["Qual arquivo guarda o banco do Active Directory no Samba?",["SYSVOL","sam.ldb (em /var/lib/samba/private/)","smb.conf","krb5.conf"],1,"O Samba guarda o banco do AD em <code>/var/lib/samba/private/sam.ldb</code> (no Windows, o equivalente é o NTDS.dit).","L1"],["O que fica no SYSVOL?",["As senhas","As GPOs e os scripts de logon","O banco do AD","Os perfis dos usuários"],1,"SYSVOL é uma pasta compartilhada em todos os DCs com as políticas (Policies) e scripts.","L1"],["Qual a diferença entre as rotas \"DNS interno\" e \"BIND9_DLZ\"?",["Nenhuma","No interno o próprio Samba responde o DNS; no BIND9_DLZ o BIND responde lendo a zona dentro do banco do AD","BIND9_DLZ não suporta AD","O interno precisa de internet"],1,"As duas guardam a zona no AD. O BIND9 dá recursos extras (RPZ, views) ao custo de mais peças.","L1"],["No Rocky, por que o curso compila o samba-dc a partir do SRPM?",["Porque é mais rápido","Porque o Rocky não distribui o papel de DC do Samba pronto","Porque o Ubuntu exige","Para mudar o código"],1,"A Red Hat não empacota o Samba como DC; o SRPM da própria distro com <code>--with dc</code> gera pacotes com os patches de segurança dela.","L1"],["Qual a fronteira de segurança do AD?",["A OU","O domínio","A floresta","O site"],2,"Domínios da mesma floresta compartilham esquema e configuração e confiam entre si.","L1"],["Você está na rota BIND9. Qual comando cria o registro A da impressora?",["Editar /etc/bind/db.{{DOM}}","samba-tool dns add — os registros moram no AD nas duas rotas","rndc addzone","nsupdate sem autenticação"],1,"Com DLZ o BIND não tem arquivo de zona do domínio: ele lê o AD. Quem grava no AD é o samba-tool.","L2"],["O que significa a flag <code>aa</code> numa resposta do dig?",["Resposta em cache","Resposta com erro","Resposta autoritativa: o servidor é dono da zona","Resposta assinada com DNSSEC"],2,"aa = authoritative answer.","L2"],["Por que testar o encaminhador em vez de usar sempre o DNS da NAT?",["Porque dependendo do modo de rede o DNS entregue pela NAT não aceita consultas encaminhadas — só um teste real prova","Porque o Samba não aceita IPs 10.x","Porque o Kerberos exige 1.1.1.1","Por estética"],0,"A mesma lição do curso de Windows: confira antes de confiar.","L2"],["Para que serve a zona reversa?",["Resolver nome → IP","Resolver IP → nome (registros PTR)","Guardar as senhas","Encaminhar para a internet"],1,"Ferramentas de diagnóstico, logs e alguns serviços consultam o nome a partir do IP.","L2"],["O que é um encaminhador (forwarder)?",["Um DC extra","O servidor para onde o DNS do domínio manda o que ele não conhece (internet)","Um registro MX","Um tipo de zona"],1,"O DNS do AD responde o domínio e repassa o resto para os encaminhadores.","L2"],["O comando que prova que o cliente acha um DC pelo DNS consulta qual tipo de registro?",["A","MX","SRV","TXT"],2,"O localizador de DC procura <code>_ldap._tcp.dc._msdcs.{{DOM}}</code> (SRV).","L2"],["Por que o DHCP deve entregar só DNS do domínio aos clientes?",["Porque é mais rápido","Porque um DNS público como alternativo faz o cliente às vezes não achar o domínio","Porque a internet exige","Para economizar IPs"],1,"O cliente usa o alternativo quando o primeiro demora: com 8.8.8.8 ali, logon e GPO falham de forma intermitente.","L2"],["Qual comando valida o arquivo do Kea sem aplicá-lo?",["systemctl reload kea","kea-dhcp4 -t /etc/kea/kea-dhcp4.conf","jq . arquivo","dhcpd -t"],1,"-t = test. O curso valida um arquivo .novo e só depois troca o oficial.","L3"],["Por que o Kea não tem “autorizar no AD” como o DHCP do Windows?",["Porque é inseguro","Porque o Samba bloqueia","A autorização é um mecanismo do DHCP Server da Microsoft; o Kea controla onde atende pela lista de interfaces","Porque o Kea é só IPv6"],2,"A “autorização” é uma convenção do Windows Server, não do protocolo DHCP.","L3"],["O cliente recebeu 169.254.x.x. Primeiro teste no servidor?",["systemctl status do serviço do Kea e o log","Reprovisionar o domínio","Trocar o DNS do cliente","Reiniciar o Samba"],0,"APIPA = ninguém respondeu DHCP. Serviço parado, placa errada na config ou Rede Interna com nome diferente.","L3"],["Quais são as quatro mensagens do DHCP, na ordem?",["Request, Offer, Ack, Discover","Discover, Offer, Request, Ack","Offer, Discover, Ack, Request","Ack, Request, Offer, Discover"],1,"DORA: o cliente procura (Discover), o servidor oferece (Offer), o cliente pede (Request) e o servidor confirma (Ack).","L3"],["O Kea precisa ser \"autorizado no AD\" como o DHCP do Windows?",["Sim, com samba-tool","Não: a autorização no AD é um mecanismo do DHCP da Microsoft","Só no Rocky","Só com BIND9"],1,"O Kea não consulta o AD. O controle de quem pode servir DHCP na rede é seu (e do switch, com DHCP snooping).","L3"],["Qual opção entrega o servidor DNS ao cliente?",["003 (router)","006 (domain-name-servers)","015 (domain-name)","051 (lease time)"],1,"006 = DNS; 003 = gateway; 015 = sufixo do domínio.","L3"],["Para que serve uma reserva?",["Bloquear um cliente","Dar sempre o mesmo IP ao mesmo MAC, sem configurar IP fixo na máquina","Aumentar o escopo","Guardar backup"],1,"A reserva mantém a gestão centralizada no DHCP com endereço previsível (impressoras, por exemplo).","L3"],["Qual escopo do samba-tool equivale a “Domínio local”?",["--group-scope=Local","--group-scope=Domain","--group-scope=Universal","--group-type=Distribution"],1,"Domain = domain local. Global e Universal têm o mesmo nome dos dois lados.","L4"],["A senha inicial não atende à complexidade. O que o samba-tool faz?",["Recusa criar a conta","Cria desativada","Cria com senha vazia","Cria e manda e-mail"],0,"Por isso o bloco confere a senha antes do laço.","L4"],["A Bia trocou de grupo, mas o acesso não mudou. Por quê?",["O Samba não suporta grupos aninhados","Precisa reprovisionar","O tíquete Kerberos dela foi emitido antes da mudança: logoff/logon","Falta reiniciar o DC"],2,"Grupos entram no tíquete no logon.","L4"],["No AGDLP, quem entra no grupo de domínio local (DL_FS_…)?",["Os usuários direto","Os grupos globais (GG_…)","Os computadores","Domain Admins"],1,"Contas → Global (quem é) → Domain Local (o que pode) → Permissão. A ACL só cita grupos DL.","L4"],["OU ou grupo: qual serve para aplicar GPO e delegar administração?",["Grupo","OU","Os dois igualmente","Nenhum"],1,"GPO se vincula a OU (e domínio/site). Grupo dá permissão e filtra GPO, mas não recebe vínculo.","L4"],["Por que não colocar usuários direto na ACL das pastas?",["Porque o Windows não deixa","Porque cada troca de pessoa exigiria mexer em ACLs de milhares de arquivos","Porque fica mais lento para abrir","Porque o servidor não aceita grupos"],1,"Com grupos, admitir ou desligar alguém é só mexer na associação ao grupo; as ACLs não mudam.","L4"],["Um grupo de escopo Global pode conter:",["Usuários e grupos globais do mesmo domínio","Grupos de domínio local","Usuários de qualquer floresta","Só computadores"],0,"Global agrupa contas do próprio domínio e pode ser usado em toda a floresta.","L4"],["Você alterou o Drives.xml à mão, mas o cliente não mudou. Por quê?",["O Samba não suporta Preferências","Faltou reiniciar o DC","A versão da GPO não subiu: o cliente acha que nada mudou","O XML precisa estar em /etc"],2,"Por isso o gpp.py sempre soma 65536 à versão (metade do usuário).","L5"],["Como filtrar uma GPO para GG_ESTAGIARIOS sem quebrar a leitura?",["Tirar o direito “aplicar” de Authenticated Users e dar ler+aplicar ao grupo","Tirar Authenticated Users totalmente","Vincular a GPO ao grupo","Mover os estagiários para outra OU"],0,"MS16-072: a conta do computador precisa ler a GPO de usuário.","L5"],["O que o <code>samba-tool gpo load</code> grava?",["Drives.xml","Registry.pol (Modelos Administrativos) a partir de JSON","O vínculo da GPO","A senha do usuário"],1,"E atualiza versão e extensões — confira com gpo show.","L5"],["Ordem de aplicação das GPOs:",["OU, domínio, site, local","Local, site, domínio, OU","Domínio, local, OU, site","Site, OU, local, domínio"],1,"LSDOU: a mais próxima do objeto (OU) é a última e vence em conflito.","L5"],["A GPO de usuário está vinculada na OU dos computadores. O que acontece?",["Aplica normalmente","Não aplica: configuração de usuário vale onde está a conta do usuário (salvo loopback)","Aplica só no servidor","Bloqueia o logon"],1,"Configuração de usuário segue a conta do usuário; para aplicar por computador é preciso o processamento de loopback.","L5"],["Depois do MS16-072, o que a filtragem de segurança de uma GPO de usuário precisa ter?",["Nada","Authenticated Users (ou Domain Computers) com Ler","Só o grupo alvo com Ler e Aplicar","Domain Admins"],1,"O computador lê a GPO no próprio contexto; sem Ler para ele, a GPO some silenciosamente.","L5"],["Qual comando mostra, no cliente, quais GPOs aplicaram e quais foram negadas?",["gpupdate /force","gpresult /r (ou /h relatório.html)","ipconfig /all","whoami"],1,"<code>gpresult</code> lista aplicadas e filtradas com o motivo.","L5"],["Onde o Samba guarda os arquivos de cada GPO?",["No sam.ldb","No SYSVOL: <code>/var/lib/samba/sysvol/{{DOM}}/Policies/{GUID}</code>","No /etc/samba","No Kea"],1,"O objeto da GPO fica no AD; os arquivos (Registry.pol, Drives.xml…) ficam no SYSVOL.","L5"],["Qual octal dá ao dono tudo, ao grupo ler/entrar e nada aos outros, numa pasta?",["770","750","705","644"],1,"7 = rwx, 5 = r-x, 0 = ---.","L6"],["Arquivo <code>-r--rw----</code>, dono ana, grupo rh, e a ana está no grupo rh. Ela consegue gravar?",["Sim, pelo grupo","Sim, root sempre","Não: ela é a dona, e a classe dono (r--) é a única avaliada","Depende do umask"],2,"Primeira classe que combina, e só ela. Teste no simulador.","L6"],["Por que usar smbcacls em vez de chmod no compartilhamento?",["Porque o Samba guarda a NT ACL completa e gera a tradução POSIX; chmod mexe só na tradução","Porque chmod não existe no Rocky","Porque o smbcacls é mais rápido","Não há diferença"],0,"Mude pelo lado Windows; leia pelos dois.","L6"],["Compartilhamento: Controle total. NTFS: Leitura. Pela rede, o usuário:",["Tem controle total","Só lê","Não acessa","Modifica"],1,"Pela rede vale a mais restritiva das duas camadas.","L6"],["Por que o curso deixa o compartilhamento amplo e controla tudo no NTFS?",["Por preguiça","Uma camada só para administrar e o mesmo resultado local e pela rede","Porque o compartilhamento não aceita grupos","Porque é mais rápido"],1,"Prática comum: compartilhamento \"Usuários autenticados: Alterar\" e a decisão fina na ACL do sistema de arquivos.","L6"],["O gerente tem Modificar com \"(IO)\" na pasta do setor. Qual o efeito?",["Ele pode excluir a pasta do setor","Ele modifica tudo dentro, mas não apaga nem renomeia a própria pasta do setor","Ele só lê","Ele altera permissões"],1,"Inherit Only: a permissão vale para o conteúdo, não para a pasta em si.","L6"],["Onde o Samba guarda a ACL do Windows de um arquivo?",["No sam.ldb","No atributo estendido <code>security.NTACL</code> (vfs_acl_xattr)","No smb.conf","No /etc/group"],1,"Por isso a cópia dos dados precisa preservar xattrs (<code>rsync -X</code>).","L6"],["Com hide unreadable, a Bia digita o caminho \\\\{{SRV1}}\\Dados\\Diretoria. O que acontece?",["Abre, porque estava só oculta","O Samba cai","Aparece vazia","Acesso negado: quem barra é a ACL; o ABE só esconde"],3,"ABE é discrição, não controle de acesso.","L7"],["ABE é uma proteção de segurança?",["Sim, substitui a ACL","Não: só esconde da listagem o que o usuário não pode abrir; quem protege é a ACL","Sim, criptografa","Só no Linux"],1,"Sem a ACL correta, quem souber o caminho entra mesmo com a pasta escondida.","L7"],["No Samba, qual a diferença entre <code>access based share enum</code> e <code>hide unreadable</code>?",["Nenhuma","O primeiro esconde compartilhamentos; o segundo esconde pastas e arquivos dentro do compartilhamento","O segundo é do Windows","O primeiro é para impressoras"],1,"São dois níveis: a lista de compartilhamentos e o conteúdo de cada um.","L7"],["Por que o ABE melhora a experiência do usuário?",["Abre os arquivos mais rápido","Ele vê só o que pode usar: menos \"acesso negado\" e menos curiosidade","Ele ganha mais espaço","Aumenta a cota"],1,"Menos chamados e menos tentativas de abrir o que não é seu.","L7"],["Por que a prova de restauração não inicia o banco restaurado?",["Porque demora","Porque um DC restaurado não pode coexistir com o original na mesma rede","Porque o restore só funciona no Windows","Porque falta licença"],1,"Identidades duplicadas quebram a replicação. A prova lê o banco sem subir o serviço.","L8"],["O que a reanimação de um tombstone NÃO devolve?",["Grupos e senha","O SID","A OU original","O nome de logon"],0,"O tombstone guarda poucos atributos; associações e segredos são descartados.","L8"],["Por que <code>chmod 600</code> no arquivo de backup?",["Para economizar espaço","Porque o tar exige","Porque ele contém os hashes de todas as senhas do domínio","Para o timer funcionar"],2,"Backup de DC é material sensível de nível máximo.","L8"],["O que é a regra 3-2-1?",["3 backups por dia","3 cópias, em 2 mídias diferentes, 1 fora do local","3 servidores, 2 domínios, 1 floresta","3 senhas"],1,"Por isso o curso tira a cópia de dentro da VM.","L8"],["Backup que nunca foi restaurado vale:",["Tanto quanto um testado","Pouco: só a prova de restauração mostra que ele funciona","Mais, porque está intacto","Nada, porque perde a validade"],1,"A Etapa de prova de restauração é parte do backup, não um extra.","L8"],["O que <code>samba-tool domain backup offline</code> gera?",["Uma cópia do /etc","Um .tar.bz2 com o banco do AD, o SYSVOL e a configuração, consistente","Só o smb.conf","Um snapshot da VM"],1,"Offline = lê os arquivos com travas, sem precisar de outro DC; serve para restaurar o domínio.","L8"],["Por que o backup de um DC tem prazo de validade (tombstone lifetime)?",["Porque o arquivo corrompe","Restaurar um DC mais velho que o tombstone (180 dias por padrão) traz de volta objetos que os outros já apagaram de vez","Porque a licença expira","Não tem prazo"],1,"Os \"objetos ressuscitados\" (lingering objects) causam inconsistência na replicação.","L8"],["Por que o arquivo de hardening do SSH começa com “10-”?",["Por estética","Porque o sshd só lê arquivos numerados","Porque os drop-ins são lidos em ordem e o primeiro valor de cada opção vence","Porque o Ubuntu exige"],2,"Ele precisa vir antes de arquivos como 50-cloud-init.conf, que podem ligar a senha.","L9"],["O que é um PSO?",["Política de senha refinada aplicada a um grupo/usuário específico","Um tipo de GPO de computador","Um backup","Uma zona do firewalld"],0,"Fine-Grained Password Policy — a mesma ideia do Windows, via samba-tool domain passwordsettings pso.","L9"],["O LAPS reduz principalmente qual ataque?",["Phishing","Movimento lateral com a mesma senha de administrador local em todas as máquinas","DDoS","SQL injection"],1,"Com senha única por máquina, um hash roubado vale para um computador só (MITRE T1550.002).","L9"],["Onde o Windows LAPS guarda a senha do administrador local?",["Num arquivo no SYSVOL","Num atributo protegido da conta de computador no AD","No registro do cliente, em texto","Num e-mail"],1,"Atributos msLAPS-*: só quem recebeu permissão lê.","L9"],["Desligar SMBv1 tem relação direta com qual incidente?",["Heartbleed","WannaCry/EternalBlue","Log4Shell","SolarWinds"],1,"O EternalBlue (CVE-2017-0144) explorava o SMBv1.","L9"],["Por que o firewall do Linux é configurado por placa (zona)?",["Porque é obrigatório","A LAN recebe os serviços do domínio e a NAT só o SSH: cada rede com o mínimo que precisa","Para ficar mais rápido","Porque o Samba exige"],1,"Menor privilégio aplicado à rede.","L9"],["O que é uma PSO?",["Um pacote do Rocky","Uma política de senha mais forte para um grupo (ex.: administradores), sem mudar a do domínio","Um tipo de backup","Uma GPO de usuário"],1,"Fine-grained password policy: <code>samba-tool domain passwordsettings pso</code>.","L9"],["O que é o As-Is?",["O ambiente desejado","O retrato do ambiente atual, coletado antes de mudar","O relatório final","O plano de testes"],1,"As-Is (antes) → To-Be (planejado) → As-Built (como ficou).","PM"],["Quando um Go/No-Go deve dar No-Go?",["Nunca","Quando um critério combinado antes não foi atendido (replicação, backup, hora, espaço…)","Quando o chefe quer","Só se faltar luz"],1,"Os critérios são escritos antes: a decisão vira checagem, não opinião.","PM"],["O 5W2H responde:",["Quem pagou","O quê, por quê, onde, quando, quem, como e quanto","Só o prazo","Só o custo"],1,"Cada pendência vira ação com dono e prazo.","PM"],["Por que dividir a migração em ondas?",["Para demorar mais","Cada onda é pequena, testável e tem volta própria; um problema não derruba tudo","Porque o software exige","Para gastar menos disco"],1,"Risco menor por mudança e aprendizado entre as ondas.","PM"],["O que diferencia o As-Built do To-Be?",["Nada","O As-Built registra como ficou de fato, com as diferenças do planejado justificadas","O As-Built é feito antes","O To-Be é o relatório final"],1,"A comparação As-Is × As-Built mostra o que foi migrado e o que ficou.","PM"],["Na matriz RACI, o \"A\" é:",["Quem executa","Quem responde pelo resultado e aprova (um só)","Quem é consultado","Quem é informado"],1,"Responsible, Accountable, Consulted, Informed.","PM"],["O que o “fora do escopo” evita?",["Que o projeto termine","Que tudo vire “aproveita e faz” e o prazo estoure","Que o patrocinador aprove","Que a LGPD se aplique"],1,"Escopo sem limite cresce sozinho; cada item extra é risco sem plano.","PM"],["Na matriz RACI, quantos “A” cada atividade deve ter?",["Nenhum","Um","Dois","Todos"],1,"Um aprovador por atividade: dois aprovadores significam que ninguém decide.","PM"],["Por que coletar o As-Is com script em vez de prints?",["É mais bonito","É repetível e comparável com o As-Built","Prints são proibidos","O script corrige erros"],1,"O mesmo script roda depois nos servidores novos e permite provar que nada faltou.","PM"],["RPO de 24 h significa que…",["o serviço pode ficar 24 h parado","pode-se perder até 24 h de dados","o backup demora 24 h","a migração dura 24 h"],1,"RTO é tempo parado; RPO é quantidade de dado que se aceita perder.","PM"],["Qual dependência costuma quebrar no dia seguinte?",["A que foi migrada","A que ninguém listou (DNS fixo, caminho em GPO, script)","O AD","O backup"],1,"Por isso a coleta procura o nome e o IP do servidor antigo em todo lugar.","PM"],["Probabilidade 4 e impacto 4 resultam em risco…",["baixo (8)","médio (12)","alto (16)","nulo"],2,"4 × 4 = 16: alto. Precisa de resposta antes da onda.","PM"],["Por que a estratégia lado a lado (swing) é a escolhida?",["É a mais rápida","O antigo continua respondendo enquanto o novo sobe; a volta é simples","Dispensa testes","Dispensa backup"],1,"Cada onda pode ser desfeita desligando o destino novo.","PM"],["Quem aprova a RFC?",["O técnico que executa","O CAB / patrocinador","O usuário","Ninguém"],1,"A habilitação de mudanças separa quem executa de quem autoriza.","PM"],["Por que não se volta snapshot de um DC em produção?",["Porque é lento","Porque causa USN rollback se ele voltar a replicar","Porque apaga o backup","Porque o VirtualBox não deixa"],1,"O DC “volta no tempo” e os outros não sabem: o domínio fica inconsistente.","PM"],["Quando o rollback é executado?",["Sempre, por segurança","Só quando um gatilho definido dispara","Nunca","Depois do aceite"],1,"Ele é planejado na etapa 4 e executado apenas se um gatilho acontecer.","PM"],["O que é o gate entre ondas?",["Um firewall","Repetir os testes antes de começar a próxima onda","Um snapshot","O aceite final"],1,"Duas ondas com problema ao mesmo tempo impedem saber a causa.","PM"],["Por que o pacote de evidências guarda SHA-256 de cada arquivo?",["Para compactar","Para provar que a evidência não foi alterada","Para criptografar","Para o DFS"],1,"O hash permite verificar depois que o arquivo é o mesmo coletado na janela.","PM"],["O que a comparação As-Is × As-Built mostra?",["A velocidade da rede","O que existia antes e não existe depois","Os usuários conectados","O tamanho do backup"],1,"Cada item faltando vira ação no plano 5W2H automaticamente.","PM"],["Quem dá o aceite formal?",["O analista","O patrocinador","O professor","O suporte"],1,"O técnico diz “pronto”; o negócio diz “aceito”.","PM"],["Por que manter o servidor antigo desligado (e não excluído) por um tempo?",["Para economizar luz","Porque desligar é reversível e excluir não","Porque a licença exige","Para o DFS"],1,"Se algo que ninguém listou parar, religa-se e corrige-se a dependência.","PM"],["Excluir a VM basta para sanitizar?",["Sim","Não: snapshots e cópias também guardam o disco antigo","Só no Linux","Só no Windows"],1,"A NIST SP 800-88r2 trata cópias e mídia virtual como mídia.","PM"],["Por que as GPOs devem ser editadas no DC dono do PDC Emulator?",["Porque é mais rápido","Porque o Samba não replica o SYSVOL: os outros DCs copiam dele","Porque o Windows exige","Porque só o PDC tem samba-tool"],1,"A cópia é unidirecional a partir do PDC.","L10"],["Depois de um seize, o DC antigo pode voltar?",["Sim, depois de um reboot","Sim, restaurado de backup","Só se tiver o mesmo IP","Nunca"],3,"Dois donos do mesmo papel corrompem o domínio (RIDs duplicados, por exemplo).","L10"],["Por que o curso proíbe snapshots de DC a partir do momento em que o domínio tem dois DCs?",["Porque ocupam disco","Voltar um snapshot faz o DC \"voltar no tempo\" e reutilizar USNs que os parceiros já viram (USN rollback)","Porque o VirtualBox não deixa","Porque apaga o SYSVOL"],1,"Objetos e senhas divergem sem erro aparente e o DC acaba isolado. O caminho de volta passa a ser desfazer o passo ou restaurar o backup.","L10"],["Qual papel FSMO é a fonte de hora do domínio?",["RID Master","Schema Master","PDC Emulator","Infrastructure Master"],2,"O PDC Emulator sincroniza com a fonte externa e os outros DCs seguem ele.","L10"],["Transferir × tomar (seize) um papel FSMO:",["São a mesma coisa","Transferir com os dois DCs no ar; tomar só quando o dono antigo nunca mais vai voltar","Tomar é mais seguro","Transferir apaga o DC antigo"],1,"Depois de um seize, o dono antigo não pode voltar à rede sem limpeza.","L10"],["O {{SRV1}} continua DC até a L14. Por quê?",["Por esquecimento","Porque ele ainda serve arquivos e é parte do plano de volta; rebaixar antes quebraria o que ainda depende dele","Porque não dá para rebaixar","Porque guarda o FSMO"],1,"A migração é em ondas: cada serviço sai com destino e prova; o rebaixamento é o último passo.","L10"],["O Samba replica o SYSVOL entre DCs?",["Sim, por DFS-R","Não: o curso copia o SYSVOL do PDC por rsync com um timer","Só no Rocky","Só com BIND9"],1,"O banco do AD replica; os arquivos das GPOs não. Por isso GPOs são editadas no PDC.","L10"],["Depois do 2º DC, o que o DHCP passa a entregar como DNS?",["Só o {{IP1}}","Os dois DCs ({{IP2}} e {{IP1}})","8.8.8.8 como alternativo","Nenhum"],1,"Se um DC parar, o cliente ainda resolve o domínio pelo outro.","L10"],["Por que o {{SRV3}} precisa do timer de cópia do SYSVOL?",["Porque o Kea usa o SYSVOL","Porque o Samba replica o banco do AD, mas não o SYSVOL","Porque o SYSVOL guarda as concessões do DHCP","Porque o PDC não tem SYSVOL"],1,"Sem a cópia, as GPOs criadas no PDC não chegam ao {{SRV3}} e as estações atendidas por ele aplicam políticas antigas.","L11"],["No hot-standby do Kea, quem atende os clientes em operação normal?",["Os dois, meio a meio","O standby","Só o primary; o standby recebe a cópia de cada concessão","Quem responder primeiro"],2,"O standby só atende depois de declarar o parceiro fora (partner-down).","L11"],["Por que liberar a porta 8000 só para o IP do parceiro?",["Porque ela aceita comandos do Kea, inclusive de gravação de concessões","Porque o DHCP usa a 8000","Porque o Windows não suporta a porta 8000","Porque o Samba usa a 8000"],0,"Sem TLS, qualquer máquina da LAN poderia mandar comandos ao Kea.","L11"],["No Kea HA em hot-standby, o que o standby faz enquanto o primary está no ar?",["Atende metade dos clientes","Recebe cada concessão do primary e fica pronto para assumir","Nada","Faz backup do AD"],1,"O pool é um só; o standby só responde quando detecta o primary fora (partner-down).","L11"],["DNS cruzado nos DCs significa:",["Cada DC aponta primeiro para si mesmo","Cada DC aponta primeiro para o parceiro e depois para si","Os dois apontam para 8.8.8.8","Só o PDC tem DNS"],1,"Evita a \"ilha de DNS\" em que um DC só enxerga os próprios registros.","L11"],["O teste de queda do {{SRV2}} mostrou que os arquivos pararam. Por quê?",["Bug do DHCP","Os dados ainda moravam num servidor só — redundância de identidade não é redundância de arquivos","Falta de licença","O DNS estava errado"],1,"É a motivação da L12 (DFS).","L11"],["Por que o [Dados] do {{SRV3}} é somente leitura?",["Porque o Samba não grava em DFS","Para economizar disco","Porque a cópia é de mão única: o que fosse gravado no {{SRV3}} seria apagado na próxima cópia","Porque o Windows exige"],2,"Sem replicação nos dois sentidos, aceitar gravação na reserva seria perder dados na volta.","L12"],["O que o <code>-X</code> do rsync carrega que importa aqui?",["O <code>security.NTACL</code>: a ACL do Windows, por SID","A senha dos usuários","O SYSVOL","O banco do AD"],0,"Sem ele, o {{SRV3}} teria arquivos sem as permissões dos setores.","L12"],["O que o curso Windows tem que o Samba não oferece nesta lição?",["Referral com dois destinos","Namespace de domínio (caminho sem nome de servidor) e DFS-R","ABE","SMB 3"],1,"Por isso aqui a raiz cita o {{SRV2}} e existe um plano de contingência para remapear.","L12"],["O Samba tem DFS-R?",["Sim","Não: ele entrega referrals MS-DFS, e a cópia entre servidores é feita por rsync","Só no BIND9","Só no Rocky"],1,"Por isso o {{SRV3}} é reserva de leitura, alimentada a cada 5 minutos.","L12"],["Qual opção do rsync carrega a ACL do Windows dos arquivos?",["-z","-X (atributos estendidos, onde fica o security.NTACL)","-v","--delete"],1,"Sem <code>-X</code> os arquivos chegam com dono e permissões POSIX, mas sem a ACL do Windows.","L12"],["Por que o {{SRV1}} fica somente leitura na janela de virada?",["Para ficar mais rápido","Para ninguém gravar na origem depois da cópia final e o dado se perder","Porque o DFS exige","Para economizar disco"],1,"Congelar a origem é o que torna a cópia final completa.","L12"],["Por que, depois de copiar <code>/srv/samba/dados</code> para o {{SRV2}}, reaplicamos as ACLs com a L6 · Etapa 3?",["Porque o tar não copia ACL","Porque o SMB exige","Porque a tradução SID → UID/GID fica no idmap.ldb de cada DC e não é replicada","Porque o SELinux apaga as ACLs"],2,"A ACL do Windows (security.NTACL) usa SIDs, iguais em todo o domínio; a ACL POSIX usa números, que podem ser diferentes em cada DC Samba.","L13"],["Qual a diferença entre <code>systemctl stop</code> e <code>systemctl disable --now</code>?",["stop para agora mas volta no boot; disable --now para agora e não volta","Nenhuma","disable apaga o pacote","stop é permanente"],0,"Num descomissionamento, um serviço que volta sozinho no reinício é uma dependência escondida.","L13"],["Para que serve o <code>sha256sum -c</code> antes de desempacotar no {{SRV2}}?",["Para comprimir o arquivo","Para provar que o pacote chegou idêntico ao que saiu do {{SRV1}}","Para criptografar","Para trocar o dono"],1,"A impressão digital muda se um único byte mudar: é a evidência de integridade da cópia.","L13"],["Por que inventariar antes de descomissionar?",["Para gerar relatório bonito","Um servidor é um conjunto de serviços e dependências; o inventário mostra o que ainda depende dele","Porque a ISO exige foto","Não precisa"],1,"Serviços, compartilhamentos, tarefas, portas e o que aponta para ele (GPO, DNS, scripts).","L13"],["O backup da L8 roda no {{SRV1}}, que não é mais o DC principal. Qual o problema?",["Nenhum","Ele não protege o domínio de hoje: o backup precisa estar nos DCs que ficam","Ocupa disco","Atrasa a replicação"],1,"O backup segue o serviço.","L13"],["O que é a varredura final?",["Antivírus","Procurar o nome do servidor antigo em GPOs, scripts, DNS e sessões: cada ocorrência vira correção ou justificativa","Desfragmentar","Limpar logs"],1,"Só depois dela o servidor pode sair da rede.","L13"],["Qual a principal vantagem do <i>scream test</i>?",["É mais rápido","É reversível em segundos: dependências esquecidas aparecem e a volta é religar o cabo","Remove os registros DNS","Libera o IP"],1,"Tirar da rede sem destruir nada transforma uma dependência esquecida num chamado simples.","L14"],["Por que renomear o smb.conf em vez de apagá-lo?",["Porque o Samba exige","Para liberar espaço","Para nada religar por engano e, ao mesmo tempo, manter o plano de volta","Para trocar o nome do host"],2,"Renomear tira do caminho e mantém a reversibilidade até o fim da retenção.","L14"],["O que é o \"scream test\"?",["Um teste de estresse","Tirar o servidor da rede sem apagá-lo e observar quem reclama; voltar é religar o cabo","Um alarme de incêndio","Teste de áudio"],1,"Revela dependências esquecidas com volta imediata.","L14"],["Por que rebaixar o DC em vez de só desligar a VM?",["Porque é mais rápido","O rebaixamento tira o DC do AD e do DNS de forma ordenada; desligado, ele vira \"fantasma\" e exige limpeza de metadados","Porque a licença exige","Não faz diferença"],1,"Metadata cleanup é o plano B, não o caminho normal.","L14"],["Qual é o último \"retrato\" do {{SRV1}} antes de mexer, já que snapshot está proibido?",["Um print da tela","O backup final (System State / samba-backup)","O inventário","Nenhum"],1,"É o ponto de volta documentado.","L14"],["Depois do rebaixamento, o que ainda precisa ser limpo?",["Nada","Registros A/PTR, conta de computador, regras de acesso remoto e documentação","Só o DHCP","O FSMO"],1,"Encerramento com evidência: o servidor sai de todos os lugares.","L14"],["Por que o {{SRVF}} entra no mesmo domínio em vez de criar filial.{{DOM}}?",["Porque domínio filho é sempre pior","Porque o Samba AD não suporta domínios filhos","Porque a filial não tem DNS","Porque o roteador não deixa"],1,"E, mesmo no Windows, um domínio só com sites e OUs costuma ser o desenho mais simples para unidades remotas.","L15"],["Como a estação da filial descobre que o {{SRVF}} está mais perto?",["Pelo nome do servidor","Pelo gateway","A sub-rede do IP dela pertence ao site Filial, e o DNS tem <code>_ldap._tcp.Filial._sites</code> apontando para o {{SRVF}}","Pela OU em que ela está"],2,"OU organiza objetos; site organiza a rede física. São coisas independentes.","L15"],["Por que a GPO da impressora é criada no {{SRV2}}?",["Porque ele é o PDC: a cópia do SYSVOL dos outros DCs parte dele","Porque a impressora está na matriz","Porque o {{SRVF}} não tem SYSVOL","Porque o Kea exige"],0,"No Samba o SYSVOL não replica sozinho: editar GPO em outro DC é perder a alteração na próxima cópia.","L15"],["Para que servem os sites e sub-redes do AD?",["Para o DNS","Para o cliente achar o DC mais próximo e o AD controlar a replicação entre locais","Para o DHCP","Para separar senhas"],1,"O cliente descobre o próprio site pela sub-rede do IP dele.","L15"],["No Linux, a filial é um DC do mesmo domínio num site próprio. Como ela ganha autonomia?",["Com outro domínio","Com uma OU própria e delegação de administração","Com outra floresta","Não ganha"],1,"OU + delegação dá autonomia sem multiplicar domínios.","L15"],["Por que a impressora da filial é instalada por IP via GPO?",["Porque é mais bonito","Para a filial imprimir localmente sem depender de spooler em DC nem do link com a matriz","Porque o DNS não funciona","Porque a matriz exige"],1,"Impressão local, sem servidor de impressão no DC.","L15"],["Por que o backup da filial tem cópia na matriz?",["Para ocupar o link","Um backup só na filial se perde junto com ela (regra 3-2-1)","Porque a filial não tem disco","Não tem"],1,"A cópia fora do local é o \"1\" da regra.","L15"],["Por que acrescentar <code>full_audit</code> ao <code>vfs objects</code> em vez de substituir?",["Por estética","Num DC o padrão é <code>dfs_samba4 acl_xattr</code>; sem o <code>acl_xattr</code> as permissões do Windows param de valer","Porque o Samba exige três módulos","Para ficar mais rápido"],1,"Substituir derruba as ACLs; acrescentar mantém tudo.","X1"],["Qual a diferença entre a política de auditoria e um log grande?",["Nenhuma","A política diz o que registrar; o tamanho diz por quanto tempo a prova fica","O log grande liga a auditoria","A política aumenta o log"],1,"Os dois são necessários: registrar e guardar.","X1"],["O arquivo de chave do LUKS fica no disco do sistema. O que ele protege?",["O servidor inteiro roubado","O disco de backup retirado ou perdido sozinho","Nada","A rede"],1,"Para o servidor inteiro, seria preciso cifrar o disco do sistema na instalação.","X2"],["O que o TPM faz no BitLocker?",["Acelera o disco","Guarda a chave e só a libera se o computador ligar do jeito esperado","Faz backup","Substitui a senha do usuário"],1,"Por isso o usuário nem percebe a criptografia.","X2"],["Por que começar o AppLocker em “somente auditoria”?",["Porque é mais rápido","Para descobrir pelo log o que seria bloqueado antes de parar alguém","Porque o bloqueio exige licença","Para economizar disco"],1,"Cada 8003 legítimo vira regra antes do bloqueio.","X3"],["O noexec na pasta de dados impede um .exe do compartilhamento de rodar no Windows?",["Sim","Não: ele protege o servidor; no Windows quem barra é o AppLocker","Só no Rocky","Só com SELinux"],1,"Cada camada protege um lugar.","X3"],["O AppLocker protege contra um administrador local mal-intencionado?",["Sim, totalmente","Não: a Microsoft não o trata como fronteira de segurança","Só no Windows 11","Só com TPM"],1,"Para isso, usuários sem admin (LAPS) e App Control.","X3"],["Num bind simples na porta 389 sem TLS, a senha…",["vai cifrada pelo Kerberos","atravessa a rede em texto","não é enviada","vai em hash forte"],1,"Por isso o teste de invasão a capturou.","X4"],["O Samba já tem TLS ligado. Por que criar uma CA?",["Por estética","O certificado de fábrica é autoassinado: cifra, mas ninguém consegue confiar nele","Porque o Samba não tem TLS","Para usar a porta 389"],1,"Sem validação, o “homem no meio” passa.","X4"],["O que precisa estar no SAN do certificado do DC?",["O nome da empresa","Os nomes pelos quais os clientes chamam o DC (FQDN, nome curto, domínio)","O IP do roteador","O e-mail do administrador"],1,"Se o nome usado não estiver no SAN, a validação falha.","X4"],["O que o DNSSEC garante?",["Sigilo da consulta","Que a resposta não foi alterada no caminho","Que o site é honesto","Que o DNS é mais rápido"],1,"Integridade e autenticidade, não sigilo.","X5"],["O Samba consegue assinar a zona do AD?",["Sim, no DNS interno","Não; dá para validar os nomes externos e registrar a exceção","Só no BIND9_DLZ","Só com AD CS"],1,"Por isso a aula do Linux é sobre validação.","X5"],["O que acontece ao consultar dnssec-failed.org num DNS que valida?",["Resolve normalmente","SERVFAIL: a assinatura quebrada é recusada","Resolve mais rápido","Volta o IP do DC"],1,"É o teste de que a validação funciona.","X5"],["Por que a intranet fica num servidor membro e não num DC?",["Porque o DC não aceita web","Menos serviços no DC = menos superfície de ataque sobre as senhas do domínio","Porque é mais rápido","Porque o DNS exige"],1,"Web recebe conexões de muitos lugares; o DC guarda as senhas.","X6"],["O navegador avisa “certificado não confiável”. A causa mais provável é…",["firewall","nome digitado fora do SAN ou CA desconhecida pela estação","falta de RAM","DHCP"],1,"O nome tem de estar no SAN e a CA tem de ser confiável.","X6"],["No Rocky, o nginx devolve 403 numa pasta nova. O que falta?",["Reiniciar o servidor","Rótulo SELinux httpd_sys_content_t na pasta","Instalar PHP","Abrir a porta 22"],1,"&lt;code&gt;semanage fcontext&lt;/code&gt; + &lt;code&gt;restorecon&lt;/code&gt;.","X6"],["No PXE, quem entrega o primeiro arquivo de boot?",["O DNS","Um servidor TFTP indicado na resposta do DHCP (ou o WDS)","O roteador","O AD"],1,"next-server + nome do arquivo.","X7"],["Por que existe uma classe “ipxe” no Kea?",["Para dar outro IP","Para o iPXE já carregado receber o menu por HTTP em vez do iPXE de novo (laço)","Para o Windows","Para o DNS"],1,"option 77 = user class “iPXE”.","X7"],["Qual é a situação do WDS em dez/2026?",["Novo e recomendado","Obsoleto: sai inteiro (inclusive o PXE) na próxima versão do Windows Server","Removido do 2025","Só para Linux"],1,"KB5129631 (set/2026).","X7"],["Por que a VPN fica numa VM dedicada?",["Para gastar menos","Porta de entrada exposta não deve morar num DC nem no servidor de arquivos","Porque o WireGuard exige","Para o DHCP"],1,"Se ela for atacada, o estrago fica contido.","X8"],["No WireGuard, o que identifica quem pode entrar?",["O usuário do AD","A chave pública cadastrada do dispositivo","O IP de origem","O MAC"],1,"Por isso revogar é tirar a chave.","X8"],["O que é túnel dividido?",["Dois túneis","Só o tráfego para a rede da empresa entra no túnel","Metade da banda","Túnel só de ida"],1,"AllowedIPs = a LAN da matriz.","X8"],["Qual a ideia dos anéis de atualização?",["Atualizar menos","Um grupo pequeno recebe primeiro; os demais depois, se nada quebrar","Atualizar só servidores","Baixar mais rápido"],1,"Piloto → produção.","X9"],["Por que os dois DCs têm janelas de atualização diferentes?",["Por estética","Se uma atualização quebrar, o outro DC continua de pé","Porque o apt exige","Para gastar menos"],1,"O PDC por último.","X9"],["No 802.1X, quem decide se o usuário entra?",["O ponto de acesso","O servidor RADIUS, consultando o AD","O DHCP","O DNS"],1,"O AP só pergunta.","X10"],["O radtest não recebe resposta. O que conferir primeiro?",["A senha do usuário","Segredo compartilhado, IP do cliente cadastrado e firewall 1812/udp","O DNS","O WSUS"],1,"Cliente desconhecido é ignorado em silêncio.","X10"],["Por que os DCs Samba precisam de “ntlm auth = mschapv2-and-ntlmv2-only”?",["Por desempenho","O padrão só aceita NTLMv2; o PEAP usa MS-CHAPv2","Para o DNS","Para o Kerberos"],1,"Libera só o MS-CHAPv2, não o NTLMv1.","X10"],["O que o TPM registra no boot medido?",["As senhas","As medidas (hashes) de cada peça que carregou","O IP","Os arquivos do usuário"],1,"O atestado compara com o esperado.","X11"],["O que aconteceu com o NAP?",["Virou o DHA","Foi removido no Windows Server 2016","Continua no NPS","Foi para o Linux"],1,"Deprecado no 2012 R2, removido no 2016.","X11"],["Por que a quarentena por GPO é só um aviso?",["Por preguiça","Bloquear a rede por GPO também bloquearia a correção; a quarentena de rede é com 802.1X/VLAN","Porque GPO não bloqueia nada","Por causa do VBS"],1,"X10 + VLAN.","X11"],["Qual endereço é o IP fixo do seu servidor principal na LAN?",["{{GW}}","{{IP1}}","{{D1}}","{{NATIP1}}"],1,"{{IP1}} (.2) na placa LAN ({{IFLAN}}). O .1 é o gateway reservado; {{NATIP1}} é o endereço da placa NAT, usado só para internet e SSH.","AR"],["Qual comando mostra, de forma curta, todas as placas e seus IPs?",["ifconfig -a","ip -br addr","netstat -i","nmtui"],1,"ip -br addr (iproute2). O ifconfig vem do net-tools, que não é mais mantido e nem vem instalado.","G"],["No Rocky Linux 10, onde fica a configuração de rede persistente?",["/etc/sysconfig/network-scripts/ifcfg-*","/etc/network/interfaces","/etc/NetworkManager/system-connections/*.nmconnection","/etc/netplan/*.yaml"],2,"O RHEL 10 só aceita o formato keyfile do NetworkManager; ifcfg não é mais suportado.","AR"],["No Ubuntu Server 26.04, a rede persistente é descrita em…",["/etc/netplan/*.yaml, aplicada pelo netplan ao systemd-networkd","/etc/network/interfaces","/etc/sysconfig/network","/etc/resolv.conf"],0,"O netplan lê os YAML e gera a configuração do systemd-networkd. Teste com netplan try/apply.","L0"],["Qual servidor DHCP usamos e por quê?",["ISC DHCP, porque é o mais conhecido","Kea, porque o ISC DHCP chegou ao fim da vida e saiu das distros","dnsmasq, porque é o padrão do Samba","O DHCP do VirtualBox"],1,"O ISC DHCP teve o fim anunciado em 2022; Ubuntu e Rocky trazem o Kea, do mesmo fabricante (ISC).","L3"],["Na rota SAMBA_INTERNAL, quem responde na porta 53?",["O named (BIND9)","O próprio processo samba","O systemd-resolved","O Kea"],1,"O serviço dns embutido no samba responde e lê as zonas direto do AD.","L2"],["Na rota BIND9_DLZ, onde ficam os registros do domínio?",["Em arquivos de zona em /etc/bind","No AD (sam.ldb), lidos pelo named via DLZ","No /etc/hosts","No Kea"],1,"O DLZ é um plugin: o named consulta o AD em tempo real. Por isso samba-tool dns funciona igual nas duas rotas.","L2"],["Por que o curso trava a rota de DNS depois da L1?",["Por estética","Porque o provisionamento grava a escolha no smb.conf e no AD; trocar no meio quebra o DNS do domínio","Porque o BIND é pago","Porque o Windows exige"],1,"A rota é decidida no provisionamento (server services, contas dns-*). Misturar instruções das duas rotas leva a um DNS que não sobe.","L2"],["Por que o Rocky Linux exige gerar os pacotes do DC?",["O Samba não roda no Rocky","A Red Hat compila o Samba sem o controlador de domínio (samba-dc)","O Rocky não tem Python","O Kerberos do Rocky é incompatível com Windows"],1,"O pacote samba-dc não é distribuído no RHEL/Rocky. O código está lá: rpmbuild --with dc gera os pacotes a partir do SRPM oficial.","G"],["Antes de instalar um pacote, qual é a checagem correta?",["Instalar sempre de novo","Ver se já está instalado (dpkg-query/rpm -q) e instalar só o que falta","Reiniciar o servidor","Apagar o cache"],1,"É o que a função instala do lib.sh faz: verifica cada pacote, mostra a versão dos instalados e instala só os ausentes.","G"],["Por que cada bloco do curso fica dentro de ( … )?",["Para ficar bonito","O subshell faz um exit de pré-checagem parar só o bloco, sem derrubar a sua sessão SSH","Para rodar mais rápido","O bash exige"],1,"Sem o parêntese, um exit encerraria o shell e a conexão PuTTY/PowerShell cairia.","G"],["Por que o relógio importa tanto para o domínio?",["Por causa dos logs","O Kerberos recusa tíquetes com diferença acima de 5 minutos","O DHCP usa a hora para escolher IPs","O SMB não funciona à noite"],1,"Kerberos usa carimbo de tempo contra replay. O chrony no DC (com ntp_signd) mantém clientes Windows sincronizados.","AR"],["Qual o equivalente Linux do icacls para ver/alterar NT ACLs pela rede?",["chmod","smbcacls","setfacl","chown"],1,"smbcacls fala SMB, como o Explorer: grava a NT ACL que o Samba guarda no atributo estendido security.NTACL.","L6"],["Qual é a forma suportada de backup do Samba AD?",["Copiar /var/lib/samba com cp","samba-tool domain backup (online/offline) e testar a restauração","Snapshot da VM apenas","tar do /etc"],1,"O samba-tool domain backup gera um .tar.bz2 consistente; a restauração é feita com samba-tool domain backup restore.","L8"],["Você colou um bloco do Ubuntu no Rocky. O que acontece?",["Funciona igual","A pré-checagem require_distro para o bloco antes de qualquer mudança","O servidor reinicia","O lab.env é apagado"],1,"Cada bloco começa conferindo a distro em /etc/os-release. Nada é alterado se não for a sua.","G"],["Qual regra de redirecionamento leva o seu PC ao SSH do {{SRV1}}?",["host 22 → 22","host 127.0.0.1:{{P1}} → {{NATIP1}}:{{GPORT}}","host 445 → {{IP1}}:22","host 3389 → {{NATIP1}}:3389"],1,"Na Rede NAT “Acesso Remoto {{VS1}}”: 127.0.0.1:{{P1}} do seu PC para a porta {{GPORT}} (o SSH do curso) do IP NAT da VM. Conecte com ssh -p {{P1}} aluno@127.0.0.1.","L5"],["Por que a regra usa 127.0.0.1 como IP do hospedeiro?",["O VirtualBox exige","O loopback não muda com a rede da escola e só aceita conexões do próprio PC","Deixa o SSH mais rápido","Para o Samba funcionar"],1,"O IP do PC na escola muda (DHCP); 127.0.0.1 é sempre o próprio PC — e o colega não alcança a sua VM.","L3"],["Você mudou o SSH do Rocky para a porta {{GPORT}} e o sshd não sobe (Permission denied ao abrir a porta). O que falta?",["Reiniciar o PC","Rotular a porta no SELinux: semanage port -a -t ssh_port_t -p tcp {{GPORT}}","Desligar o firewall","Trocar para Ubuntu"],1,"No Rocky o SELinux só deixa o sshd abrir portas do tipo ssh_port_t.","L9"]],"f":[["Port forwarding","Regra do NAT que entrega o que chega numa porta do seu PC numa porta da VM.","AR"],["Loopback","127.0.0.1: o próprio computador. Uma porta aberta nele não é vista pela rede.","AR"],["Chave SSH","Par de arquivos: a privada fica no seu PC; a pública vai para <code>~/.ssh/authorized_keys</code> no servidor.","AR"],["FQDN","Nome completo: nome do host + domínio ({{SRV1}}.{{DOM}}).","L0"],["chrony","Serviço de hora (NTP) do curso; <code>chronyc tracking</code> mostra a sincronização.","L0"],["netplan","Configuração de rede do Ubuntu em YAML, em <code>/etc/netplan/</code>.","L0"],["nmcli","Linha de comando do NetworkManager (Rocky).","L0"],["Controlador de domínio (DC)","Servidor que guarda uma cópia gravável do AD e autentica usuários e computadores.","L1"],["Catálogo Global (GC)","Índice parcial de todos os objetos da floresta (porta 3268); usado no logon e em buscas.","L1"],["Kerberos","Protocolo de autenticação do AD por tíquetes; exige hora sincronizada (±5 min).","L1"],["Realm","Nome do domínio Kerberos: o próprio domínio escrito em maiúsculas.","L1"],["samba-tool","Ferramenta de administração do Samba AD: domínio, usuários, DNS, GPO, FSMO…","L1"],["Registro A","Nome → endereço IPv4.","L2"],["Registro PTR","Endereço → nome (zona reversa in-addr.arpa).","L2"],["Registro SRV","Onde está um serviço: nome, porta, prioridade e peso.","L2"],["Encaminhador","DNS para onde vão as consultas que o servidor não sabe responder.","L2"],["DORA","Discover, Offer, Request, Ack — a conversa do DHCP.","L3"],["Escopo / subnet","Faixa de endereços que o DHCP distribui numa rede.","L3"],["Concessão (lease)","Empréstimo de um IP por tempo limitado; o cliente renova na metade.","L3"],["APIPA","169.254.x.x: endereço que o Windows se dá quando nenhum DHCP responde.","L3"],["AGDLP","Accounts → Global → Domain Local → Permission.","L4"],["OU","Contêiner para organizar objetos, vincular GPO e delegar administração.","L4"],["Grupo Global (GG_)","Reúne pessoas por função ou setor: \"quem é\".","L4"],["Grupo de Domínio Local (DL_)","Representa um acesso a um recurso: \"o que pode\".","L4"],["LSDOU","Local, Site, Domínio, OU: ordem de aplicação; a última vence.","L5"],["Filtragem de segurança","Quem precisa ter Ler + Aplicar para a GPO valer.","L5"],["Loopback","Modo que aplica configurações de usuário conforme o computador onde ele entrou.","L5"],["gpresult","Mostra no cliente as GPOs aplicadas e filtradas.","L5"],["Permissão efetiva","O que o usuário realmente consegue, somando grupos e aplicando a regra da mais restritiva entre as camadas.","L6"],["Herança","Permissões que a pasta recebe do pai e repassa aos filhos.","L6"],["(IO) Inherit Only","Permissão que vale só para o conteúdo, não para a pasta.","L6"],["CREATOR OWNER","Quem cria o arquivo recebe a permissão definida para esse marcador.","L6"],["ABE","Access-Based Enumeration: lista só o que o usuário pode abrir.","L7"],["hide unreadable","Opção do Samba que esconde arquivos e pastas sem leitura.","L7"],["3-2-1","3 cópias, 2 mídias, 1 fora do local.","L8"],["Tombstone lifetime","Tempo (padrão 180 dias) em que um objeto excluído ainda é lembrado; também a validade de um backup de DC.","L8"],["systemd timer","Agendamento do systemd (substitui o cron); <code>systemctl list-timers</code>.","L8"],["LAPS","Senha de administrador local única e trocada automaticamente, guardada no AD.","L9"],["Superfície de ataque","Tudo que um atacante pode tocar: serviços, portas, contas, protocolos.","L9"],["LLMNR","Resolução de nomes por difusão na rede local; alvo do Responder.","L9"],["PSO","Política de senha específica para um grupo.","L9"],["As-Is","Como o ambiente está antes da mudança.","PM"],["To-Be","Como o ambiente deve ficar.","PM"],["As-Built","Como o ambiente ficou de fato.","PM"],["Go/No-Go","Decisão de seguir ou não, com critérios combinados antes.","PM"],["RACI","Quem executa, quem responde, quem é consultado e quem é informado.","PM"],["FSMO","Cinco papéis que só um DC exerce por vez: Schema, Naming, RID, PDC e Infrastructure.","L10"],["USN","Número sequencial de cada mudança num DC; base da replicação.","L10"],["USN rollback","DC voltado no tempo (snapshot) que reusa USNs e diverge sem erro.","L10"],["PDC Emulator","Papel FSMO de hora, senhas recentes e edição de GPO.","L10"],["RID Master","Entrega blocos de RIDs para os DCs criarem SIDs únicos.","L10"],["Kea HA","Alta disponibilidade do Kea por hooks (<code>libdhcp_ha.so</code>), com primary e standby.","L11"],["Partner-down","Estado em que o parceiro sobrevivente assume todos os clientes.","L11"],["Referral","Resposta do namespace dizendo ao cliente para qual servidor ir.","L12"],["Janela de virada","Período curto, combinado, em que a origem congela e a cópia final acontece.","L12"],["Inventário","Lista do que roda no servidor e do que depende dele.","L13"],["Varredura final","Procura do nome antigo em tudo antes de desligar.","L13"],["Scream test","Desligar da rede sem apagar e ouvir quem reclama.","L14"],["Metadata cleanup","Remoção manual de um DC que sumiu sem rebaixamento.","L14"],["Rebaixamento (demote)","Transformar um DC em servidor comum de forma ordenada.","L14"],["Site","Local físico com rede rápida; agrupa sub-redes e DCs.","L15"],["Site link","Ligação entre sites com custo e intervalo de replicação.","L15"],["Delegação","Poder administrativo sobre uma OU, sem ser admin do domínio.","L15"],["vfs_full_audit","Módulo do Samba que registra as operações dos usuários num compartilhamento.","X1"],["auditd","Auditoria do kernel do Linux, por regras.","X1"],["TPM","Chip que guarda chaves e confere a integridade do boot.","X2"],["LUKS","Formato de disco cifrado do Linux.","X2"],["AppLocker","Regras do que pode rodar, por caminho, editor ou hash.","X3"],["noexec","Montagem onde nada executa.","X3"],["LDAPS","LDAP dentro de TLS, porta 636.","X4"],["CA","Quem assina os certificados em que os outros confiam.","X4"],["DNSSEC","Assinaturas nos registros DNS.","X5"],["RRSIG","A assinatura de um conjunto de registros.","X5"],["Vínculo / server block","Protocolo, porta e nome que um site atende.","X6"],["HSTS","Cabeçalho que manda o navegador usar só HTTPS naquele nome.","X6"],["CNAME","Apelido de DNS que aponta para outro nome.","X6"],["PXE","Boot pela placa de rede.","X7"],["TFTP","Cópia simples de arquivos usada no boot.","X7"],["iPXE","Carregador de boot pela rede que fala HTTP.","X7"],["VPN","Túnel cifrado até a rede da empresa.","X8"],["WireGuard","VPN moderna baseada em pares de chaves.","X8"],["Revogação","Retirar a chave de um dispositivo para cortar o acesso.","X8"],["Anel de atualização","Grupo que recebe atualizações numa ordem definida.","X9"],["apt-cacher-ng","Cache de pacotes do apt na LAN.","X9"],["RADIUS","Protocolo de autenticação central para equipamentos de rede.","X10"],["802.1X","Controle de acesso na porta do switch ou no Wi-Fi.","X10"],["Cliente RADIUS","Equipamento que pergunta ao servidor RADIUS.","X10"],["Atestado de saúde","Laudo assinado do estado do dispositivo no boot.","X11"],["Secure Boot","Só deixa carregar o que é assinado.","X11"],["Quarentena","Isolar quem está fora da regra até corrigir.","X11"],["Samba AD DC","Implementação livre de um controlador de domínio Active Directory: LDAP, Kerberos, DNS, SMB e GPO no Linux.","L5"],["sam.ldb","Banco do diretório no Samba (/var/lib/samba/private) — o equivalente do NTDS.dit.","G"],["SAMBA_INTERNAL","Rota de DNS em que o próprio samba responde na porta 53, lendo as zonas do AD.","L2"],["BIND9_DLZ","Rota em que o named (BIND9) responde e lê as zonas do AD por um plugin (dlz_bind9_18.so).","L2"],["/etc/lab/lab.env","Variáveis do seu laboratório no servidor (domínio, IPs, placas, rota de DNS). Toda etapa lê este arquivo.","L2"],["require / check","Funções do lib.sh: require para o bloco se um teste falhar; check só registra (validações). Nomes em inglês, como no mercado; o comentário de cada bloco explica em português.","G"],["ip -br addr","Visão curta de placas e IPs (iproute2) — substitui ifconfig.","G"],["ss -tulpn","Portas TCP/UDP escutando e o processo dono — substitui netstat.","AR"],["netplan try","Aplica a rede e desfaz sozinho em 120 s se você não confirmar: proteção contra perder o SSH.","AR"],["nmcli connection","Gerencia os perfis do NetworkManager (Rocky): show, add, modify, up, down.","L0"],[".nmconnection","Arquivo keyfile do NetworkManager em /etc/NetworkManager/system-connections (permissão 600).","G"],["Nome previsível (enp0s3)","en = Ethernet · p0 = barramento PCI 0 · s3 = slot 3. Não muda com a ordem de detecção.","G"],["Kea DHCPv4","Servidor DHCP atual da ISC; configuração em JSON (/etc/kea/kea-dhcp4.conf). Teste com kea-dhcp4 -t.","L3"],["chrony + ntp_signd","Servidor de hora do DC; o socket ntp_signd deixa o Samba assinar as respostas para clientes Windows.","L0"],["rwx = 421","r=4 ler · w=2 gravar · x=1 executar/entrar. Cada dígito do octal é a soma de uma classe.","G"],["SGID em pasta (2xxx)","Arquivos criados dentro herdam o grupo da pasta.","L4"],["Sticky (1xxx)","Em pasta: cada um só apaga o que é seu. Ex.: /tmp = 1777.","G"],["umask 022","Arquivo nasce 644 e pasta 755: tira o w de grupo e outros.","L4"],["NT ACL no Samba","Permissão estilo Windows guardada em security.NTACL (xattr); o Samba também traduz para ACL POSIX.","L6"],["smbcacls","Vê e altera NT ACLs pelo protocolo SMB — o “icacls” do Linux.","L6"],["samba-tool gpo load","Grava políticas de Registro (Registry.pol) numa GPO a partir de um JSON.","L5"],["Preferências (GPP)","Drives.xml e Shortcuts.xml no SYSVOL + extensão no AD + versão nova: o cliente aplica no logon.","G"],["samba-tool domain backup offline","Gera um .tar.bz2 íntegro do DC (banco, sysvol, configuração) — o “System State” do Samba.","L8"],["Tombstone","Objeto excluído que fica em CN=Deleted Objects por 180 dias; pode ser reanimado (com perda de atributos).","L8"],["SYSVOL no Samba","Não é replicado entre DCs: rsync agendado a partir do DC dono do PDC Emulator.","L10"],["Transfer × Seize","Transfer: os dois DCs online. Seize: o antigo morreu — e não pode voltar à rede.","L10"],["dnf exclude=samba*","Impede que um dnf update troque o Samba recompilado pelo da distro (que não tem DC) no Rocky.","G"],["Headless","VM ligada sem janela (Start without GUI); administrada só por SSH/RDP.","AR"]],"g":[["5W2H","Ferramenta de plano de ação: what, why, where, when, who, how, how much.",["PM"]],["802.1X","Padrão de autenticação na porta do switch ou no Wi-Fi: só entra na rede quem se identifica (ex.: pelo AD).",[]],["_msdcs","Subzona com os registros que localizam DCs, GCs e o PDC.",["L2"]],["ABE","<i lang=\"en\">Access-Based Enumeration</i> — enumeração baseada em acesso. A listagem mostra só o que o usuário pode abrir (a proteção continua sendo a ACL).",[]],["ACE","Cada entrada da ACL (um grupo + uma permissão).",["L6"]],["Aceite","Concordância formal do responsável de que o resultado atende.",["PM"]],["ACL","<i lang=\"en\">Access Control List</i> — Lista de controle de acesso: quem pode o quê num objeto.",["L6"]],["ACL POSIX","Permissões extras além de dono/grupo/outros (getfacl/setfacl). O + no ls -l indica que existe.",["L6"]],["ACPI","<i lang=\"en\">Advanced Configuration and Power Interface</i> — interface avançada de configuração e energia. O \"botão de desligar\": pede ao sistema para desligar direito.",[]],["Active Directory (AD)","Serviço de diretório: guarda usuários, computadores, grupos e políticas de um domínio.",["L1"]],["AD","<i lang=\"en\">Active Directory</i> — diretório ativo. Serviço de diretório que guarda usuários, computadores, grupos e políticas do domínio.",[]],["AD DS","<i lang=\"en\">Active Directory Domain Services</i> — Serviços de Domínio do Active Directory. O papel do Windows Server que faz do servidor um controlador de domínio.",[]],["ADMX","<i lang=\"en\">Administrative Template XML</i> — modelo administrativo em XML. Arquivo que descreve as configurações de Modelos Administrativos da GPO.",[]],["ADUC","<i lang=\"en\">Active Directory Users and Computers</i> — Usuários e Computadores do Active Directory. Console gráfico para administrar contas e OUs.",[]],["ADWS","<i lang=\"en\">Active Directory Web Services</i> — serviços web do Active Directory. Serviço que o PowerShell do AD usa para conversar com o DC.",[]],["AGDLP","<i lang=\"en\">Accounts → Global → Domain Local → Permissions</i> — contas → grupos globais → grupos de domínio local → permissões. Modelo de uso de grupos para dar acesso sem pôr pessoas direto nas ACLs.",[]],["AP","<i lang=\"en\">Access Point</i> — ponto de acesso. Equipamento que dá acesso à rede sem fio.",[]],["APIPA","<i lang=\"en\">Automatic Private IP Addressing</i> — endereçamento IP privado automático. 169.254.x.x: o Windows se dá esse IP quando nenhum DHCP responde.",["L3"]],["AppArmor","Controle de acesso obrigatório do Ubuntu: perfis limitam o que cada programa pode abrir.",["L9"]],["AppLocker","Recurso do Windows que define quais programas, instaladores e scripts podem rodar, por caminho, editor ou hash.",[]],["apt / dpkg","Gerenciadores de pacotes da família Debian/Ubuntu. dpkg-query -W consulta o que está instalado.",[]],["ARP","<i lang=\"en\">Address Resolution Protocol</i> — protocolo de resolução de endereços. Descobre o MAC a partir do IP na rede local.",[]],["As-Built","Do inglês, “como foi construído”. O registro de como o ambiente ficou de fato, com as diferenças do planejado.",["PM"]],["As-Is","Do inglês, “como está”. O retrato do ambiente atual, coletado antes de qualquer mudança.",[]],["Atualização dinâmica","Clientes e DCs registram os próprios nomes no DNS; no AD, de forma segura.",["L2"]],["auditd","<i lang=\"en\">Linux Audit Daemon</i> — serviço de auditoria do Linux. Registra no kernel acessos a arquivos e comandos conforme regras.",[]],["backup","Do inglês, “cópia de segurança”. Cópia dos dados guardada à parte para restaurar depois.",[]],["baseline","Do inglês, “linha de base”. Configuração de referência usada para comparar e auditar.",[]],["BIA","<i lang=\"en\">Business Impact Analysis</i> — análise de impacto no negócio. Estudo do quanto custa cada serviço parado e por quanto tempo é tolerável.",[]],["BIND","<i lang=\"en\">Berkeley Internet Name Domain</i>. Servidor DNS mais usado no Linux (BIND9 é a versão atual).",[]],["Bind simples","Autenticação LDAP com usuário e senha enviados como estão.",["X4"]],["BIND9 / named","Servidor DNS da ISC. Na rota BIND9_DLZ responde pelo domínio lendo o AD.",["L2"]],["BIND9_DLZ","Modo em que o BIND responde o DNS lendo as zonas direto do banco do Samba AD.",["L1"]],["BitLocker","Criptografia de disco inteiro do Windows; a chave fica no TPM e a recuperação pode ir para o AD.",[]],["CAB","<i lang=\"en\">Change Advisory Board</i> — comitê consultivo de mudanças. Grupo que avalia e aprova mudanças de risco.",[]],["Chave de recuperação","Segredo reserva que abre o disco quando o caminho normal falha.",["X2"]],["checklist","Do inglês, “lista de verificação”. Lista de itens a conferir, um a um.",[]],["chrony","Serviço de hora (NTP) atual do Linux; substitui o ntpd.",["L0"]],["CIS","<i lang=\"en\">Center for Internet Security</i> — Centro para Segurança da Internet. Entidade que publica os CIS Benchmarks, guias de configuração segura.",[]],["cloud-init","Configura a VM no primeiro boot; no Ubuntu gera o 50-cloud-init.yaml da rede.",[]],["CMDB","<i lang=\"en\">Configuration Management Database</i> — banco de dados de gerenciamento de configuração. Inventário dos itens de TI e de como eles dependem uns dos outros.",[]],["CNAME","<i lang=\"en\">Canonical Name</i> — nome canônico. Registro DNS que é um apelido para outro nome.",[]],["COBIT","<i lang=\"en\">Control Objectives for Information and Related Technologies</i> — objetivos de controle para a informação e tecnologias. Framework de governança de TI da ISACA.",[]],["compliance","Do inglês, “conformidade”. Estar de acordo com leis, normas e políticas internas.",[]],["controle compensatório","Medida que reduz o risco enquanto o controle principal não pode ser aplicado (ex.: isolar a máquina que ficou sem LAPS).",["L1"]],["crypttab","Arquivo que diz quais volumes cifrados abrir no boot e com qual chave.",["X2"]],["CSE","<i lang=\"en\">Client-Side Extension</i> — extensão do lado do cliente. Componente do Windows que aplica um tipo de configuração da GPO.",[]],["CSF","<i lang=\"en\">Cybersecurity Framework</i> — estrutura de cibersegurança. Framework do NIST que organiza a segurança em funções (governar, identificar, proteger, detectar, responder, recuperar).",[]],["CSV","<i lang=\"en\">Comma-Separated Values</i> — valores separados por vírgula. Tabela em texto, uma linha por registro.",[]],["DC","<i lang=\"en\">Domain Controller</i> — controlador de domínio. Servidor que guarda uma cópia do AD e autentica usuários e computadores.",[]],["Delegação","Dar a alguém poder sobre uma OU específica sem torná-lo administrador do domínio.",["L4"]],["demote","Do inglês, “rebaixar”. Transformar um DC em servidor comum, de forma ordenada.",[]],["Descomissionamento","Retirada planejada de um servidor: cada serviço com destino, prova e evidência.",["L13"]],["DFS","<i lang=\"en\">Distributed File System</i> — sistema de arquivos distribuído. Caminho único para pastas que podem estar em vários servidores.",[]],["DFS-R","<i lang=\"en\">DFS Replication</i> — replicação do DFS. Replica pastas entre servidores, só as diferenças.",[]],["DHCP","<i lang=\"en\">Dynamic Host Configuration Protocol</i> — Protocolo que entrega IP, máscara, gateway e DNS automaticamente (UDP 67/68).",["L3"]],["dig / host","Ferramentas de consulta DNS (pacote bind9-dnsutils / bind-utils).",["L2"]],["DLZ","Dynamically Loadable Zones: plugin que deixa o BIND ler zonas de outra base — aqui, do AD.",["L2"]],["DN (Distinguished Name)","Caminho completo de um objeto: <code>CN=…,OU=…,{{DN}}</code>.",["L4"]],["dnf / rpm","Gerenciadores de pacotes da família Red Hat/Rocky. rpm -q consulta o que está instalado.",[]],["DNS","<i lang=\"en\">Domain Name System</i> — Sistema de Nomes de Domínio. Traduz nomes em endereços IP (e localiza os serviços do domínio).",[]],["DNSSEC","<i lang=\"en\">DNS Security Extensions</i> — extensões de segurança do DNS. Assinaturas digitais nos registros DNS para provar que a resposta não foi alterada.",[]],["Drop-in do systemd","Arquivo que altera um serviço ou timer sem editar o original.",["X9"]],["DRS","<i lang=\"en\">Directory Replication Service</i> — Replicação do diretório entre DCs (samba-tool drs showrepl).",[]],["DSRM","<i lang=\"en\">Directory Services Restore Mode</i> — Modo de Restauração dos Serviços de Diretório. Modo do DC para restaurar o AD com o serviço parado; tem senha própria.",["L1"]],["DWORD","<i lang=\"en\">Double Word</i> — palavra dupla. Tipo de valor numérico de 32 bits no registro do Windows.",[]],["ED25519","Algoritmo moderno de chave SSH: curto, rápido e seguro.",[]],["EFI","<i lang=\"en\">Extensible Firmware Interface</i> — interface de firmware extensível. O firmware moderno (UEFI) que substitui a BIOS.",[]],["Enumeração baseada em acesso","Recurso que filtra a listagem de pastas pela permissão de quem lista.",["L7"]],["Envenenamento de cache","Ataque que injeta respostas falsas no DNS.",["X5"]],["Escopo de grupo","Global, Domain Local ou Universal: define quem pode ser membro e onde o grupo pode ser usado.",["L4"]],["Esquema","Definição dos tipos de objeto e atributos que o AD aceita.",["L1"]],["ESU","<i lang=\"en\">Extended Security Updates</i> — atualizações de segurança estendidas. Programa pago que continua entregando correções de segurança para um Windows fora do suporte.",[]],["EternalBlue","Exploit do SMBv1 usado pelo WannaCry em 2017.",[]],["failback","Do inglês, “voltar ao original”. Retorno ao servidor principal depois de um failover.",[]],["failover","Do inglês, “assumir no lugar”. Quando um servidor cai, o parceiro assume o serviço.",[]],["fapolicyd","<i lang=\"en\">File Access Policy Daemon</i> — serviço de política de acesso a arquivos. Controle de execução do Rocky/RHEL: só roda o que é confiável.",["X3"]],["FGPP","<i lang=\"en\">Fine-Grained Password Policy</i> — política de senha refinada. Política de senha específica para um grupo, além da do domínio.",[]],["firewalld","Firewall por zonas do Rocky (firewall-cmd), por cima do nftables.",["L9"]],["Floresta","Conjunto de domínios que compartilham esquema e configuração; fronteira de segurança.",["L1"]],["FQDN","<i lang=\"en\">Fully Qualified Domain Name</i> — nome de domínio totalmente qualificado. Nome completo do host, com o domínio (servidor.empresa.local).",["L0"]],["FSMO","<i lang=\"en\">Flexible Single Master Operations</i> — Cinco papéis únicos do AD (Schema, Naming, PDC, RID, Infrastructure). samba-tool fsmo show.",["L10"]],["GC","<i lang=\"en\">Global Catalog</i> — Catálogo Global. Índice parcial de todos os objetos da floresta, usado no logon e em buscas.",["L3"]],["GID","<i lang=\"en\">Group Identifier</i> — identificador de grupo. Número do grupo no Linux.",[]],["Go/No-Go","Do inglês, “seguir / não seguir”. Decisão formal de executar ou não uma etapa, com critérios combinados antes.",["PM"]],["GPMC","<i lang=\"en\">Group Policy Management Console</i> — Console de Gerenciamento de Política de Grupo. Ferramenta gráfica para criar, vincular e diagnosticar GPOs.",[]],["GPO","<i lang=\"en\">Group Policy Object</i> — Objeto de Política de Grupo: conjunto de configurações aplicado a usuários ou computadores.",["L5"]],["GPP","<i lang=\"en\">Group Policy Preferences</i> — Preferências de Política de Grupo. Parte da GPO que configura sem travar (unidades, atalhos, impressoras).",["L5"]],["GUI","<i lang=\"en\">Graphical User Interface</i> — interface gráfica do usuário. Janelas e cliques, em vez de comandos.",[]],["HA","<i lang=\"en\">High Availability</i> — alta disponibilidade. O serviço continua no ar mesmo se um servidor cair.",[]],["Hardening","Endurecimento: reduzir a superfície de ataque de um sistema.",["L9"]],["hash","Do inglês, “resumo”. Impressão digital de um dado; no Windows, a forma como a senha é guardada.",[]],["Headless","VM em execução sem janela; administrada só por acesso remoto.",["AR"]],["Hot-standby","Um servidor atende e o outro fica sincronizado, pronto para assumir.",["L11"]],["hypercare","Do inglês, “cuidado intensivo”. Período logo após a virada com equipe de prontidão para resolver problemas rápido.",[]],["idmap","Tradução entre SID do Windows e UID/GID do Linux (idmap.ldb no DC).",[]],["IEC","<i lang=\"en\">International Electrotechnical Commission</i> — Comissão Eletrotécnica Internacional. Entidade que publica normas em conjunto com a ISO.",[]],["IETF","<i lang=\"en\">Internet Engineering Task Force</i> — Força-Tarefa de Engenharia da Internet. Organização que publica os padrões (RFCs) da internet.",[]],["Ilha de DNS","DC que só consulta a si mesmo e não enxerga registros dos outros.",["L11"]],["implantação parcial","Recurso aplicado só nos sistemas que o suportam, com a parte que ficou de fora registrada como exceção.",["L1"]],["IP","<i lang=\"en\">Internet Protocol</i> — protocolo da internet. Endereço numérico de cada equipamento na rede.",[]],["iproute2","Pacote do comando ip e do ss — o padrão atual de rede no Linux.",[]],["ISC","<i lang=\"en\">Internet Systems Consortium</i> — consórcio de sistemas da internet. Organização que mantém o Kea e o BIND.",[]],["ISO","<i lang=\"en\">International Organization for Standardization</i> — Organização Internacional de Normalização. Entidade que publica normas internacionais (ex.: ISO/IEC 27001).",[]],["Item-level targeting","Do inglês, “direcionamento por item”. Filtro das Preferências de GPO que aplica um item só para quem atende a uma condição.",[]],["ITIL","<i lang=\"en\">Information Technology Infrastructure Library</i> — biblioteca de infraestrutura de TI. Conjunto de boas práticas de gestão de serviços de TI.",[]],["Janela de observação","Período, com prazo, em que o servidor fica fora da rede antes da remoção definitiva.",["L14"]],["journalctl","Leitura dos logs do systemd (journald). journalctl -u samba-ad-dc -f acompanha ao vivo.",[]],["JSON","<i lang=\"en\">JavaScript Object Notation</i> — notação de objetos do JavaScript. Formato de texto para dados estruturados (muitos arquivos de configuração e respostas de API usam).",[]],["KDC","<i lang=\"en\">Key Distribution Center</i> — centro de distribuição de chaves. Serviço do Kerberos (no DC) que emite os tíquetes.",[]],["Kea","Servidor DHCP da ISC, configurado em JSON (<code>/etc/kea/kea-dhcp4.conf</code>).",["L3"]],["Kerberos","Autenticação por tíquetes (porta 88). Heimdal no Samba do Ubuntu; MIT no Samba do Rocky.",["AR"]],["keyfile","Formato .nmconnection do NetworkManager; único aceito no RHEL/Rocky 10.",[]],["Keylime","Atestado remoto por TPM no Linux.",["X11"]],["krbtgt","Conta do AD cuja chave assina todos os tíquetes Kerberos do domínio.",[]],["lab.env","Arquivo do curso com os seus dados (nome, IPs, domínio, rota de DNS) usado por todos os blocos.",["L0"]],["lab.env / lib.sh","Arquivos do curso em /etc/lab: variáveis do seu laboratório e as funções de checagem.",[]],["LAN","<i lang=\"en\">Local Area Network</i> — rede local. A rede interna do laboratório, onde ficam o domínio e os clientes.",[]],["LAPS","<i lang=\"en\">Local Administrator Password Solution</i> — solução de senha do administrador local. Senha de administrador local única por máquina, trocada sozinha e guardada no AD.",[]],["LDAP","<i lang=\"en\">Lightweight Directory Access Protocol</i> — Protocolo de consulta ao diretório (389; GC 3268).",[]],["LDAPS","<i lang=\"en\">LDAP over SSL/TLS</i> — LDAP criptografado. LDAP protegido por TLS (porta 636).",[]],["LGPD","Lei Geral de Proteção de Dados. Lei brasileira (13.709/2018) sobre o tratamento de dados pessoais.",[]],["lib.sh","Biblioteca de checagens do curso: <code>require</code>, <code>check</code>, <code>install_pkgs</code>, <code>backup_file</code>…",["L0"]],["Lista de permitidos","Abordagem em que só roda o que foi aprovado.",["X3"]],["LLMNR","<i lang=\"en\">Link-Local Multicast Name Resolution</i> — resolução de nomes por multicast local. Resolução de nomes por difusão na rede local; alvo de captura de credenciais.",[]],["Load balance","Os dois servidores atendem ao mesmo tempo, cada um uma parte dos clientes.",["L11"]],["loopback","Do inglês, “retorno”. 127.0.0.1, o próprio computador; uma porta aberta nele não é vista pela rede.",[]],["LTS","<i lang=\"en\">Long-Term Support</i> — suporte de longo prazo. Versão do Ubuntu com atualizações por 5 anos ou mais.",[]],["LUKS","<i lang=\"en\">Linux Unified Key Setup</i> — padrão de chave unificado do Linux. Formato de disco cifrado do Linux, com várias chaves de acesso para a mesma chave-mestra.",["X2"]],["MAC","<i lang=\"en\">Media Access Control</i> — controle de acesso ao meio. Endereço físico gravado na placa de rede.",[]],["Masquerade","NAT que troca a origem pelo IP do roteador.",["X8"]],["MBCO","<i lang=\"en\">Minimum Business Continuity Objective</i> — objetivo mínimo de continuidade. Nível mínimo de serviço aceitável durante uma crise.",[]],["Menor privilégio","Cada conta, serviço e rede com o mínimo necessário.",["L9"]],["metadata cleanup","Do inglês, “limpeza de metadados”. Remoção manual, do AD e do DNS, de um DC que sumiu sem ser rebaixado.",["L10"]],["MITRE ATT&amp;CK","<i lang=\"en\">Adversarial Tactics, Techniques and Common Knowledge</i> — Catálogo público de técnicas de ataque, usado para justificar cada medida.",["L9"]],["MS-DFS","<i lang=\"en\">Microsoft Distributed File System protocol</i> — protocolo DFS da Microsoft. O protocolo de referrals do DFS; o Samba o oferece com links msdfs:.",[]],["MS-DFS no Samba","Links simbólicos <code>msdfs:</code> que fazem o Samba entregar referrals.",["L12"]],["MS16-072","Atualização de 2016 que fez o computador ler as GPOs de usuário; mudou a regra da filtragem.",["L5"]],["MSI","<i lang=\"en\">Microsoft Installer</i> — instalador da Microsoft. Pacote de instalação que uma GPO consegue distribuir.",[]],["multimestre","Todos os servidores aceitam gravação e replicam entre si; não há um “principal”.",[]],["namespace","Do inglês, “espaço de nomes”. Caminho lógico que esconde em qual servidor os dados estão.",[]],["NAT","<i lang=\"en\">Network Address Translation</i> — tradução de endereços de rede. Troca o endereço interno pelo externo; no VirtualBox, dá internet e acesso remoto às VMs.",[]],["net-tools","Pacote antigo do ifconfig/route/netstat; sem manutenção ativa e fora da instalação padrão.",[]],["NetBIOS","<i lang=\"en\">Network Basic Input/Output System</i> — sistema básico de entrada e saída de rede. Nomes curtos de computador resolvidos por difusão; legado que o DNS substitui.",[]],["NETLOGON","Compartilhamento dos DCs com scripts de logon (fica dentro do SYSVOL).",[]],["netplan","Camada de configuração de rede do Ubuntu em YAML (/etc/netplan).",["L0"]],["NetworkManager","Gerenciador de rede do Rocky (nmcli, nmtui).",["L0"]],["next-server","Campo do DHCP com o servidor de boot.",["X7"]],["nftables","Filtro de pacotes atual do kernel (nft). ufw e firewalld usam o nftables por baixo.",["L9"]],["NIST","<i lang=\"en\">National Institute of Standards and Technology</i> — Instituto Nacional de Padrões e Tecnologia (EUA). Órgão que publica guias de segurança gratuitos, como a série SP 800.",[]],["NLA","<i lang=\"en\">Network Level Authentication</i> — autenticação no nível da rede. O RDP exige login antes de abrir a sessão gráfica.",[]],["noexec","Opção de montagem que impede executar programas a partir daquele sistema de arquivos.",["X3"]],["NPS","<i lang=\"en\">Network Policy Server</i> — servidor de políticas de rede. O RADIUS da Microsoft, usado para Wi-Fi e VPN autenticados pelo AD.",[]],["NT ACL","Lista de permissões no formato Windows; o Samba guarda em security.NTACL.",["L6"]],["NTDS","<i lang=\"en\">NT Directory Services</i> — serviços de diretório do NT. Nome do banco do AD no Windows (NTDS.dit).",[]],["NTFS","<i lang=\"en\">New Technology File System</i> — sistema de arquivos da tecnologia NT. Sistema de arquivos do Windows, com permissões por ACL.",[]],["NTLM","<i lang=\"en\">NT LAN Manager</i> — gerenciador de LAN do NT. Autenticação antiga do Windows, mais fraca que o Kerberos.",[]],["ntlm_auth","Ferramenta do Samba que confere senhas no AD.",["X10"]],["NTP","<i lang=\"en\">Network Time Protocol</i> — Protocolo de sincronização de hora (UDP 123).",["L0"]],["Onda","Parte da migração executada e validada de uma vez.",["PM"]],["OU","<i lang=\"en\">Organizational Unit</i> — unidade organizacional. Contêiner do AD para organizar objetos, vincular GPOs e delegar administração.",[]],["partner-down","Do inglês, “parceiro fora”. Estado em que o servidor sobrevivente atende todos os clientes.",[]],["PDC","<i lang=\"en\">Primary Domain Controller</i> — controlador de domínio primário. No AD atual, o papel FSMO PDC Emulator: hora, senhas recentes e edição de GPO.",[]],["PDCA","<i lang=\"en\">Plan, Do, Check, Act</i> — planejar, fazer, checar, agir. Ciclo de melhoria contínua usado nas normas de gestão.",[]],["Placa LAN","Placa ligada à Rede Interna ({{IFLAN}}, {{IP1}}): domínio, DHCP, arquivos.",["L3"]],["Placa NAT","Placa ligada à Rede NAT do VirtualBox ({{IFNAT}}, 10.0.x): internet e SSH.",["AR"]],["Plano de volta (rollback)","Como desfazer uma mudança; depois do 2º DC, é desfazer o passo ou restaurar o backup — nunca snapshot.",["L10"]],["PMBOK","<i lang=\"en\">Project Management Body of Knowledge</i> — guia do conhecimento em gerenciamento de projetos. Referência do PMI para gestão de projetos.",[]],["PMI","<i lang=\"en\">Project Management Institute</i> — Instituto de Gerenciamento de Projetos. Associação que publica o PMBOK.",[]],["Port forwarding","Regra que leva uma porta do seu PC até uma porta da VM na Rede NAT.",["AR"]],["POSIX","<i lang=\"en\">Portable Operating System Interface</i> — interface portátil de sistema operacional. Padrão Unix; aqui, as permissões dono/grupo/outros do Linux.",[]],["Preferências (GPP)","Parte da GPO que configura sem travar (unidades mapeadas, atalhos); o usuário pode alterar.",["L5"]],["PrintNightmare","Falha de 2021 no spooler de impressão do Windows que permitia executar código remotamente.",[]],["Pré-semeadura (preseed)","Copiar os dados antes da replicação para a sincronização inicial ser rápida.",["L12"]],["PSO","<i lang=\"en\">Password Settings Object</i> — objeto de configurações de senha. O objeto que guarda uma FGPP.",[]],["PTR","<i lang=\"en\">Pointer record</i> — registro ponteiro. Registro DNS reverso: endereço IP → nome.",[]],["PuTTY","Cliente SSH gráfico para Windows (versão atual 0.85).",["AR"]],["PXE","<i lang=\"en\">Preboot Execution Environment</i> — ambiente de execução pré-inicialização. Inicializar o computador pela rede, sem disco.",[]],["RACI","<i lang=\"en\">Responsible, Accountable, Consulted, Informed</i> — executa, responde, é consultado, é informado. Matriz que diz o papel de cada pessoa em cada atividade.",[]],["RDP","<i lang=\"en\">Remote Desktop Protocol</i> — protocolo de área de trabalho remota. Acesso gráfico remoto ao Windows.",[]],["Rede NAT (NAT Network)","Roteador virtual do VirtualBox com nome, DHCP próprio e regras de porta; no curso, uma por VM.",["AR"]],["referral","Do inglês, “indicação”. Resposta do DFS dizendo ao cliente para qual servidor ir.",[]],["Registry.pol","Arquivo da GPO com as configurações de registro (Modelos Administrativos).",["L5"]],["Replicação multimestre","Todo DC aceita gravações e as replica para os outros.",["L10"]],["Repositório Central","Pasta no SYSVOL com os ADMX, para todos os editores de GPO verem os mesmos modelos.",[]],["Requisição de mudança (RFC)","Pedido formal de mudança com escopo, risco, janela e volta.",["PM"]],["Reserva","Associação fixa MAC → IP dentro do DHCP.",["L3"]],["Retenção","Por quanto tempo se guarda a VM e o backup final depois do desligamento.",["L14"]],["RFC","<i lang=\"en\">Request for Comments</i> — <i lang=\"en\">Request for Change</i> — requisição de mudança. Pedido formal de mudança com escopo, risco, janela e plano de volta.",[]],["RHEL","<i lang=\"en\">Red Hat Enterprise Linux</i>. O Linux corporativo da Red Hat, de que o Rocky é compatível.",[]],["RID","<i lang=\"en\">Relative Identifier</i> — identificador relativo. Parte final do SID; o RID Master distribui blocos deles aos DCs.",[]],["robocopy","Cópia robusta de arquivos do Windows: retoma, mantém permissões e espelha pastas.",[]],["rollback","Do inglês, “reverter, voltar atrás”. O plano para desfazer uma mudança e voltar ao estado anterior.",["PM"]],["Roteador","Equipamento que liga redes diferentes (matriz ↔ filial).",["L15"]],["RPC","<i lang=\"en\">Remote Procedure Call</i> — chamada de procedimento remoto. Forma de um programa executar funções em outro computador.",[]],["rpmbuild","Compila pacotes RPM a partir do código-fonte (SRPM). No Rocky gera o samba-dc.",[]],["RPO","<i lang=\"en\">Recovery Point Objective</i> — Quanto de dados a empresa aceita perder (intervalo entre backups).",["L8"]],["RPZ","<i lang=\"en\">Response Policy Zone</i> — zona de política de resposta. Recurso do BIND para bloquear ou reescrever respostas DNS.",[]],["RSAT","<i lang=\"en\">Remote Server Administration Tools</i> — Ferramentas de Administração de Servidor Remoto. Consoles e módulos para administrar o servidor a partir de um cliente.",[]],["rsyncd","Modo servidor do rsync, com módulos e controle de quem pode ler.",["L12"]],["RTO","<i lang=\"en\">Recovery Time Objective</i> — Quanto tempo a empresa aceita ficar parada até restaurar.",["L8"]],["SACL","<i lang=\"en\">System Access Control List</i> — lista de controle de acesso do sistema. Parte da segurança de um objeto que diz quais acessos geram evento de auditoria.",["X1"]],["sam.ldb","Banco do AD no Samba (em <code>/var/lib/samba/private/</code>).",["L1"]],["SAN","Subject Alternative Name: os nomes que um certificado vale.",["X4"]],["sanitização","Apagar uma mídia de forma que os dados não possam ser recuperados (NIST SP 800-88).",[]],["scream test","Do inglês, “teste do grito”. Tirar um servidor da rede sem apagá-lo e ver quem reclama; voltar é religar.",["L14"]],["SD-WAN","<i lang=\"en\">Software-Defined Wide Area Network</i> — rede de longa distância definida por software. Forma de ligar filiais usando vários links com controle central.",[]],["Secure Boot","Do inglês, “inicialização segura”. O firmware só carrega sistemas assinados digitalmente.",[]],["Segredo compartilhado","Senha entre o cliente e o servidor RADIUS.",["X10"]],["Seize","Tomar à força um papel FSMO quando o dono antigo está perdido para sempre.",["L10"]],["SELinux","<i lang=\"en\">Security-Enhanced Linux</i> — Controle de acesso obrigatório do Rocky (getenforce). Diagnóstico: ausearch -m AVC.",["L9"]],["SELinux / AppArmor","Controle de acesso obrigatório do Linux: limita o que cada serviço pode tocar, mesmo como root.",["L9"]],["Servidor membro","Servidor do domínio que não é controlador de domínio.",["X6"]],["SID","<i lang=\"en\">Security Identifier</i> — Identificador de segurança de contas e grupos do AD.",["L4"]],["SIEM","<i lang=\"en\">Security Information and Event Management</i> — gestão de informações e eventos de segurança. Sistema que junta e analisa os logs de segurança.",[]],["site link","Do inglês, “ligação entre sites”. Conexão lógica entre sites do AD, com custo e intervalo de replicação.",["L15"]],["SMB","<i lang=\"en\">Server Message Block</i> — bloco de mensagem do servidor. Protocolo de compartilhamento de arquivos e impressoras usado pelas redes Windows.",[]],["smb.conf","Configuração do Samba (/etc/samba/smb.conf). testparm valida.",[]],["smbcacls","Ferramenta do Samba para ler e alterar ACLs Windows pela rede.",["L6"]],["SMBv1","Versão antiga do SMB, sem as proteções modernas; deve ficar desligada.",[]],["snapshot","Do inglês, “retrato instantâneo”. Foto do estado da VM para voltar depois — proibido em DC quando o domínio tem mais de um DC.",[]],["SNI","Server Name Indication: o nome do site enviado no começo do TLS.",["X6"]],["SOA","<i lang=\"en\">Start of Authority</i> — início de autoridade. Registro DNS com os dados de controle da zona.",[]],["SP","<i lang=\"en\">Special Publication</i> — publicação especial. Série de guias técnicos do NIST (ex.: SP 800-53).",[]],["spooler","Do inglês, “fila de impressão”. Serviço que gerencia a impressão; desligado nos DCs por segurança.",[]],["SRPM","<i lang=\"en\">Source RPM</i> — Pacote de código-fonte (.src.rpm) com spec, fontes e patches da distribuição.",[]],["SRV","<i lang=\"en\">Service record</i> — registro de serviço. Registro DNS que diz onde está um serviço (host, porta, prioridade).",[]],["SSH","<i lang=\"en\">Secure Shell</i> — Acesso remoto seguro ao terminal (padrão 22/TCP; no curso, {{GPORT}}).",["L5"]],["sshd","Servidor SSH do Linux; a configuração fica em <code>/etc/ssh/sshd_config</code> e <code>sshd_config.d/</code>.",["AR"]],["Sub-rede do AD","Faixa de IPs associada a um site.",["L15"]],["subshell ( … )","Bash filho: variáveis e exit ficam dentro dele.",[]],["systemctl","Controla serviços do systemd: status, start, enable, mask.",[]],["systemd","O gerenciador de serviços do Linux: liga, desliga e agenda serviços.",[]],["systemd-resolved","Resolvedor DNS local do Ubuntu (127.0.0.53). resolvectl status mostra o DNS de cada placa.",["L2"]],["SYSVOL","<i lang=\"en\">System Volume</i> — Pasta com GPOs e scripts (/var/lib/samba/sysvol), compartilhada como \\\\{{DOM}}\\SYSVOL.",["L5"]],["TAP","Termo de Abertura do Projeto. Documento que autoriza o projeto e registra objetivo, escopo e responsáveis.",["PM"]],["TCP","<i lang=\"en\">Transmission Control Protocol</i> — protocolo de controle de transmissão. Transporte com conexão e confirmação de entrega.",[]],["template","Do inglês, “modelo”. Documento ou configuração pronta para copiar e preencher.",[]],["testparm","Valida o smb.conf e mostra os valores efetivos.",[]],["TGT","<i lang=\"en\">Ticket-Granting Ticket</i> — tíquete que concede tíquetes. O primeiro tíquete do Kerberos, recebido no logon.",[]],["TIC","Tecnologia da Informação e Comunicação. O conjunto de sistemas, redes e serviços de informação da organização.",[]],["timer","Do inglês, “temporizador”. Agendamento do systemd (substitui o cron); <code>systemctl list-timers</code> mostra os próximos.",[]],["TLS","<i lang=\"en\">Transport Layer Security</i> — segurança da camada de transporte. Criptografia das conexões de rede.",[]],["To-Be","Do inglês, “como será”. O desenho de como o ambiente deve ficar depois da mudança.",[]],["Tombstone","Objeto excluído mantido por 180 dias; base da reanimação no Samba.",["L8"]],["TPM","<i lang=\"en\">Trusted Platform Module</i> — módulo de plataforma confiável. Chip (ou versão virtual) que guarda chaves de criptografia.",[]],["Trilha de auditoria","Registro cronológico que permite reconstruir quem fez o quê, quando e de onde.",["X1"]],["TTL","<i lang=\"en\">Time To Live</i> — tempo de vida. Por quanto tempo uma resposta pode ficar em cache.",[]],["Túnel dividido","VPN que leva só o tráfego da empresa.",["X8"]],["UAC","<i lang=\"en\">User Account Control</i> — Controle de Conta de Usuário. Pede confirmação antes de uma ação com privilégio de administrador.",[]],["UDP","<i lang=\"en\">User Datagram Protocol</i> — protocolo de datagrama do usuário. Transporte sem conexão, mais leve (DNS, DHCP, NTP).",[]],["UEFI","<i lang=\"en\">Unified Extensible Firmware Interface</i> — interface unificada de firmware extensível. O firmware moderno que substitui a BIOS.",[]],["ufw","<i lang=\"en\">Uncomplicated Firewall</i> — Firewall simplificado do Ubuntu, por cima do nftables.",["L9"]],["UID","<i lang=\"en\">User Identifier</i> — identificador de usuário. Número do usuário no Linux.",[]],["umask","Máscara que define as permissões iniciais de arquivos e pastas novos.",[]],["UNC","<i lang=\"en\">Universal Naming Convention</i> — convenção universal de nomes. Caminho de rede no formato \\\\servidor\\compartilhamento.",[]],["UPN","<i lang=\"en\">User Principal Name</i> — nome principal do usuário. Login no formato usuario@dominio.",[]],["USN","<i lang=\"en\">Update Sequence Number</i> — número de sequência de atualização. Contador de mudanças de cada DC, base da replicação.",["L10"]],["VM","<i lang=\"en\">Virtual Machine</i> — máquina virtual. Computador simulado dentro do VirtualBox.",[]],["VPN","<i lang=\"en\">Virtual Private Network</i> — rede privada virtual. Túnel criptografado que liga redes ou usuários pela internet.",[]],["WDAC","<i lang=\"en\">Windows Defender Application Control</i> — controle de aplicativos do Windows Defender. Lista de programas autorizados a executar.",[]],["winbind","Parte do Samba que liga usuários e grupos do AD aos usuários do Linux.",[]],["WSL","<i lang=\"en\">Windows Subsystem for Linux</i> — subsistema Windows para Linux. Roda um Linux dentro do Windows.",[]],["WSUS","<i lang=\"en\">Windows Server Update Services</i> — serviços de atualização do Windows Server. Servidor que distribui as atualizações do Windows na rede.",[]],["xattr","<i lang=\"en\">extended attributes</i> — Atributo estendido do sistema de arquivos Linux; o Samba guarda nele a ACL do Windows.",["L6"]],["XML","<i lang=\"en\">Extensible Markup Language</i> — linguagem de marcação extensível. Formato de texto com marcas, usado em relatórios e preferências de GPO.",[]],["YAML","<i lang=\"en\">YAML Ain't Markup Language</i>. Formato de configuração por indentação (o netplan usa).",[]],["Zona integrada ao AD","Zona DNS guardada dentro do banco do AD e replicada com ele.",["L2"]],["Âncora de confiança","Chave pública em que o resolvedor confia sem precisar de outra prova.",["X5"]]],"l":[["AR","Acesso remoto: Rede NAT + SSH/RDP"],["L0","L0 · Preparar o servidor (base)"],["L1","L1 · Samba AD DC — o domínio"],["L2","L2 · DNS do domínio"],["L3","L3 · DHCP (Kea) e ingresso"],["L4","L4 · OUs, usuários e grupos"],["L5","L5 · GPO — no terminal"],["L6","L6 · Permissões Linux + Samba"],["L7","L7 · Ocultar pastas (ABE)"],["L8","L8 · Backup do Samba AD"],["L9","L9 · Hardening + LAPS"],["L10","L10 · 2º DC, DNS redundante e FSMO"],["L11","L11 · srv03: 3º DC, DNS cruzado e Kea em HA"],["L12","L12 · Arquivos: do srv01 para o DFS no Samba"],["L13","L13 · Descomissionar o srv01 (1): serviços restantes"],["L14","L14 · Descomissionar o srv01 (2): observar, rebaixar e desligar"],["L15","L15 · Filial: rede, roteador, site e DC da filial"],["PM","PM · Visão geral e identificação"],["X1","X1 · X1 · Auditoria (full_audit + auditd)"],["X2","X2 · X2 · Disco cifrado (LUKS)"],["X3","X3 · X3 · Controle de execução"],["X4","X4 · X4 · LDAPS com CA interna"],["X5","X5 · X5 · DNSSEC (validação)"],["G","Geral"]],"groups":[["fund","🏗️ Fundação (até a L9)",["AR","L0","L1","L2","L3","L4","L5","L6","L7","L8","L9"]],["mig","🚀 Migração (L10–L15)",["L10","L11","L12","L13","L14","L15"]],["proj","📋 Projeto de Migração",["PM"]],["sec","🔒 Segurança avançada (aulas extras)",["X1","X2","X3","X4","X5"]]],"nt":[229,819],"tt":[["controles? compensat[óo]rios?","","controle compensatório: medida que reduz o risco enquanto o controle principal não pode ser aplicado (ex.: isolar a máquina que ficou sem LAPS)"],["Item\\-level\\ targeting","i","Item-level targeting — “direcionamento por item”: filtro das Preferências de GPO que aplica um item só para quem atende a uma condição"],["implanta[çc][ãa]o parcial","","implantação parcial: recurso aplicado só nos sistemas que o suportam, com a parte que ficou de fora registrada como exceção"],["Repositório\\ Central","","Repositório Central: pasta no SYSVOL com os ADMX, para todos os editores de GPO verem os mesmos modelos"],["metadata\\ cleanup","i","metadata cleanup — “limpeza de metadados”: remoção manual, do AD e do DNS, de um DC que sumiu sem ser rebaixado"],["port\\ forwarding","i","port forwarding — “encaminhamento de porta”: regra que entrega o que chega numa porta do seu PC numa porta da VM"],["PrintNightmare","","PrintNightmare: falha de 2021 no spooler de impressão do Windows que permitia executar código remotamente"],["NetworkManager","","NetworkManager: serviço que gerencia a rede no Rocky (comando nmcli)"],["RFC(?!\\s*\\d)","","RFC — Request for Change (requisição de mudança): pedido formal de mudança com escopo, risco, janela e plano de volta"],["pré\\-semeadura","i","pré-semeadura: copiar os dados antes da replicação para a sincronização inicial ser rápida (em inglês, preseed)"],["pass\\-the\\-hash","i","pass-the-hash — “passar o hash”: ataque que usa o hash roubado da senha sem precisar descobri-la"],["RFC(?=\\s*\\d)","","RFC — Request for Comments (pedido de comentários): documento numerado da IETF que define um protocolo da internet"],["MITRE ATT&amp;CK|MITRE ATT&CK","","MITRE ATT&CK — Adversarial Tactics, Techniques and Common Knowledge (táticas, técnicas e conhecimento comum de adversários): catálogo público da MITRE com as técnicas de ataque, numeradas (ex.: T1550)"],["partner\\-down","i","partner-down — “parceiro fora”: estado em que o servidor sobrevivente atende todos os clientes"],["Registry\\.pol","","Registry.pol: arquivo da GPO com as configurações de registro (Modelos Administrativos)"],["scream\\ test","i","scream test — “teste do grito”: tirar um servidor da rede sem apagá-lo e ver quem reclama; voltar é religar"],["hot\\-standby","i","hot-standby — “reserva quente”: um servidor atende e o outro fica sincronizado, pronto para assumir"],["EternalBlue","","EternalBlue: exploit do SMBv1 usado pelo WannaCry em 2017"],["Secure\\ Boot","i","Secure Boot — “inicialização segura”: o firmware só carrega sistemas assinados digitalmente"],["multimestre","","multimestre: todos os servidores aceitam gravação e replicam entre si; não há um “principal”"],["sanitização","i","sanitização: apagar uma mídia de forma que os dados não possam ser recuperados (NIST SP 800-88)"],["compliance","i","compliance — “conformidade”: estar de acordo com leis, normas e políticas internas"],["scavenging","i","scavenging — “limpeza (de registros)”: remoção automática de registros DNS dinâmicos velhos"],["checklist","i","checklist — “lista de verificação”: lista de itens a conferir, um a um"],["framework","i","framework — “estrutura de referência”: conjunto organizado de práticas que guia um trabalho"],["tombstone","i","tombstone — “lápide”: objeto excluído que o AD ainda lembra por um tempo (padrão 180 dias) para replicar a exclusão"],["site\\ link","i","site link — “ligação entre sites”: conexão lógica entre sites do AD, com custo e intervalo de replicação"],["namespace","i","namespace — “espaço de nomes”: caminho lógico que esconde em qual servidor os dados estão"],["hardening","i","hardening — “endurecimento”: reduzir a superfície de ataque: desligar o que não se usa e restringir o resto"],["BitLocker","","BitLocker: criptografia de disco inteiro do Windows; a chave fica no TPM e a recuperação pode ir para o AD"],["AppLocker","","AppLocker: recurso do Windows que define quais programas, instaladores e scripts podem rodar, por caminho, editor ou hash"],["fapolicyd","","fapolicyd — File Access Policy Daemon (serviço de política de acesso a arquivos): controle de execução do Rocky/RHEL: só roda o que é confiável"],["hypercare","i","hypercare — “cuidado intensivo”: período logo após a virada com equipe de prontidão para resolver problemas rápido"],["firewalld","","firewalld: firewall do Rocky, organizado por zonas"],["opção\\ 006","","opção 006: opção do DHCP que entrega os servidores DNS ao cliente"],["As[- ]Built","i","As-Built — “como foi construído”: o registro de como o ambiente ficou de fato, com as diferenças do planejado"],["Go ?/ ?No[- ]Go|(?<!/)No[- ]Go","i","Go/No-Go — “seguir / não seguir”: decisão formal de executar ou não uma etapa, com critérios combinados antes"],["roll-?back","i","rollback — “reverter, voltar atrás”: o plano para desfazer uma mudança e voltar ao estado anterior"],["failback","i","failback — “voltar ao original”: retorno ao servidor principal depois de um failover"],["baseline","i","baseline — “linha de base”: configuração de referência usada para comparar e auditar"],["template","i","template — “modelo”: documento ou configuração pronta para copiar e preencher"],["loopback","i","loopback — “retorno”: 127.0.0.1, o próprio computador; uma porta aberta nele não é vista pela rede"],["failover","i","failover — “assumir no lugar”: quando um servidor cai, o parceiro assume o serviço"],["referral","i","referral — “indicação”: resposta do DFS dizendo ao cliente para qual servidor ir"],["Kerberos","","Kerberos: protocolo de autenticação do AD por tíquetes; exige relógios com no máximo 5 minutos de diferença"],["AppArmor","","AppArmor: controle de acesso obrigatório do Ubuntu, por perfil de programa"],["snapshot","i","snapshot — “retrato instantâneo”: foto do estado da VM para voltar depois — proibido em DC quando o domínio tem mais de um DC"],["headless","i","headless — “sem interface”: a VM roda em segundo plano, sem janela, e você administra só por acesso remoto"],["NETLOGON","","NETLOGON: compartilhamento dos DCs com scripts de logon (fica dentro do SYSVOL)"],["robocopy","","robocopy: cópia robusta de arquivos do Windows: retoma, mantém permissões e espelha pastas"],["Entra\\ ID","","Entra ID: o diretório de identidades na nuvem da Microsoft (antigo Azure AD)"],["nftables","","nftables: o filtro de pacotes do kernel Linux que o ufw e o firewalld usam por baixo"],["cutover","i","cutover — “virada”: o momento em que o serviço passa da origem para o destino"],["staging","i","staging — “área de preparo”: pasta temporária onde o DFS-R monta os arquivos antes de enviar"],["spooler","i","spooler — “fila de impressão”: serviço que gerencia a impressão; desligado nos DCs por segurança"],["ED25519","","ED25519: algoritmo moderno de chave SSH: curto, rápido e seguro"],["SELinux","","SELinux — Security-Enhanced Linux (Linux com segurança aprimorada): controle de acesso obrigatório do Rocky: limita o que cada serviço pode tocar"],["XTS\\-AES","","XTS-AES: modo de cifra de disco do BitLocker (o 256 bits é o mais forte)"],["NetBIOS","","NetBIOS — Network Basic Input/Output System (sistema básico de entrada e saída de rede): nomes curtos de computador resolvidos por difusão; legado que o DNS substitui"],["netplan","","netplan: configuração de rede do Ubuntu em arquivos YAML"],["systemd","","systemd: o gerenciador de serviços do Linux: liga, desliga e agenda serviços"],["winbind","","winbind: parte do Samba que liga usuários e grupos do AD aos usuários do Linux"],["SYSVOL","","SYSVOL — System Volume (volume do sistema): pasta compartilhada em todos os DCs com as GPOs e os scripts de logon"],["demote","i","demote — “rebaixar”: transformar um DC em servidor comum, de forma ordenada"],["SD\\-WAN","","SD-WAN — Software-Defined Wide Area Network (rede de longa distância definida por software): forma de ligar filiais usando vários links com controle central"],["MS\\-DFS","","MS-DFS — Microsoft Distributed File System protocol (protocolo DFS da Microsoft): o protocolo de referrals do DFS; o Samba o oferece com links msdfs:"],["(?<!Server )backup(?! do Windows)","i","backup — “cópia de segurança”: cópia dos dados guardada à parte para restaurar depois"],["DNSSEC","","DNSSEC — DNS Security Extensions (extensões de segurança do DNS): assinaturas digitais nos registros DNS para provar que a resposta não foi alterada"],["DNSKEY","","DNSKEY: registro DNSSEC com a chave pública da zona, usada para conferir as assinaturas"],["auditd","","auditd — Linux Audit Daemon (serviço de auditoria do Linux): registra no kernel acessos a arquivos e comandos conforme regras"],["noexec","","noexec: opção de montagem que impede executar programas a partir daquele sistema de arquivos"],["802\\.1X","","802.1X: padrão de autenticação na porta do switch ou no Wi-Fi: só entra na rede quem se identifica (ex.: pelo AD)"],["krbtgt","","krbtgt: conta do AD cuja chave assina todos os tíquetes Kerberos do domínio"],["DCSync","","DCSync: técnica de ataque que finge ser um DC para pedir a replicação das senhas"],["chrony","","chrony: serviço de hora (NTP) do Linux; chronyc tracking mostra a sincronização"],["As[- ]Is","i","As-Is — “como está”: o retrato do ambiente atual, coletado antes de qualquer mudança"],["To[- ]Be","i","To-Be — “como será”: o desenho de como o ambiente deve ficar depois da mudança"],["COBIT","","COBIT — Control Objectives for Information and Related Technologies (objetivos de controle para a informação e tecnologias): framework de governança de TI da ISACA"],["PMBOK","","PMBOK — Project Management Body of Knowledge (guia do conhecimento em gerenciamento de projetos): referência do PMI para gestão de projetos"],["AD\\ DS","","AD DS — Active Directory Domain Services (Serviços de Domínio do Active Directory): o papel do Windows Server que faz do servidor um controlador de domínio"],["AGDLP","","AGDLP — Accounts → Global → Domain Local → Permissions (contas → grupos globais → grupos de domínio local → permissões): modelo de uso de grupos para dar acesso sem pôr pessoas direto nas ACLs"],["LSDOU","","LSDOU — Local, Site, Domain, OU (local, site, domínio, OU): ordem de aplicação das GPOs; a última (OU) vence em conflito"],["seize","i","seize — “tomar à força”: assumir um papel FSMO quando o DC dono nunca mais vai voltar"],["trust","i","trust — “confiança”: relação que deixa usuários de um domínio acessarem recursos de outro"],["CNAME","","CNAME — Canonical Name (nome canônico): registro DNS que é um apelido para outro nome"],["APIPA","","APIPA — Automatic Private IP Addressing (endereçamento IP privado automático): 169.254.x.x: o Windows se dá esse IP quando nenhum DHCP responde"],["LLMNR","","LLMNR — Link-Local Multicast Name Resolution (resolução de nomes por multicast local): resolução de nomes por difusão na rede local; alvo de captura de credenciais"],["NTACL","","NTACL — NT Access Control List (ACL do Windows): atributo onde o Samba guarda a ACL do Windows de cada arquivo (security.NTACL)"],["POSIX","","POSIX — Portable Operating System Interface (interface portátil de sistema operacional): padrão Unix; aqui, as permissões dono/grupo/outros do Linux"],["DFS\\-N","","DFS-N — DFS Namespaces (namespaces do DFS): o caminho lógico (\\\\dominio\\Arquivos) que aponta para vários servidores"],["DFS\\-R","","DFS-R — DFS Replication (replicação do DFS): replica pastas entre servidores, só as diferenças"],["LDAPS","","LDAPS — LDAP over SSL/TLS (LDAP criptografado): LDAP protegido por TLS (porta 636)"],["DWORD","","DWORD — Double Word (palavra dupla): tipo de valor numérico de 32 bits no registro do Windows"],["timer","","timer — “temporizador”: agendamento do systemd (substitui o cron); systemctl list-timers mostra os próximos"],["AD\\ CS","","AD CS — Active Directory Certificate Services (serviços de certificado do Active Directory): a autoridade certificadora da Microsoft integrada ao domínio"],["RRSIG","","RRSIG — Resource Record Signature (assinatura do registro): registro DNSSEC com a assinatura de um conjunto de registros"],["xattr","","xattr — extended attributes (atributos estendidos): dados extras gravados junto do arquivo no Linux; o Samba guarda neles a ACL do Windows"],["SMBv1","","SMBv1: versão antiga do SMB, sem as proteções modernas; deve ficar desligada"],["idmap","","idmap: tabela do Samba que traduz SIDs do AD em UID/GID do Linux"],["IETF","","IETF — Internet Engineering Task Force (Força-Tarefa de Engenharia da Internet): organização que publica os padrões (RFCs) da internet"],["5W2H","","5W2H — o quê, por quê, onde, quando, quem, como, quanto: ferramenta de plano de ação: cada pendência vira ação com dono e prazo (do inglês what, why, where, when, who, how, how much)"],["RACI","","RACI — Responsible, Accountable, Consulted, Informed (executa, responde, é consultado, é informado): matriz que diz o papel de cada pessoa em cada atividade"],["CMDB","","CMDB — Configuration Management Database (banco de dados de gerenciamento de configuração): inventário dos itens de TI e de como eles dependem uns dos outros"],["MBCO","","MBCO — Minimum Business Continuity Objective (objetivo mínimo de continuidade): nível mínimo de serviço aceitável durante uma crise"],["PDCA","","PDCA — Plan, Do, Check, Act (planejar, fazer, checar, agir): ciclo de melhoria contínua usado nas normas de gestão"],["ITIL","","ITIL — Information Technology Infrastructure Library (biblioteca de infraestrutura de TI): conjunto de boas práticas de gestão de serviços de TI"],["NIST","","NIST — National Institute of Standards and Technology (Instituto Nacional de Padrões e Tecnologia (EUA)): órgão que publica guias de segurança gratuitos, como a série SP 800"],["LGPD","","LGPD — Lei Geral de Proteção de Dados: lei brasileira (13.709/2018) sobre o tratamento de dados pessoais"],["RODC","","RODC — Read-Only Domain Controller (controlador de domínio somente leitura): DC com cópia só de leitura do AD, para locais menos seguros"],["GPMC","","GPMC — Group Policy Management Console (Console de Gerenciamento de Política de Grupo): ferramenta gráfica para criar, vincular e diagnosticar GPOs"],["ADMX","","ADMX — Administrative Template XML (modelo administrativo em XML): arquivo que descreve as configurações de Modelos Administrativos da GPO"],["ADUC","","ADUC — Active Directory Users and Computers (Usuários e Computadores do Active Directory): console gráfico para administrar contas e OUs"],["RSAT","","RSAT — Remote Server Administration Tools (Ferramentas de Administração de Servidor Remoto): consoles e módulos para administrar o servidor a partir de um cliente"],["NTDS","","NTDS — NT Directory Services (serviços de diretório do NT): nome do banco do AD no Windows (NTDS.dit)"],["DSRM","","DSRM — Directory Services Restore Mode (Modo de Restauração dos Serviços de Diretório): modo do DC para restaurar o AD com o serviço parado; tem senha própria"],["FSMO","","FSMO — Flexible Single Master Operations (operações de mestre único flexíveis): cinco papéis que só um DC exerce por vez (Schema, Naming, RID, PDC, Infrastructure)"],["FGPP","","FGPP — Fine-Grained Password Policy (política de senha refinada): política de senha específica para um grupo, além da do domínio"],["LAPS","","LAPS — Local Administrator Password Solution (solução de senha do administrador local): senha de administrador local única por máquina, trocada sozinha e guardada no AD"],["FQDN","","FQDN — Fully Qualified Domain Name (nome de domínio totalmente qualificado): nome completo do host, com o domínio (servidor.empresa.local)"],["BIND","","BIND — Berkeley Internet Name Domain: servidor DNS mais usado no Linux (BIND9 é a versão atual)"],["DHCP","","DHCP — Dynamic Host Configuration Protocol (protocolo de configuração dinâmica de hosts): entrega IP, máscara, gateway e DNS automaticamente"],["DORA","","DORA — Discover, Offer, Request, Ack (descobrir, oferecer, pedir, confirmar): as quatro mensagens do DHCP, na ordem"],["MCLT","","MCLT — Maximum Client Lead Time (tempo máximo de antecipação ao cliente): quanto um parceiro do failover DHCP pode estender concessões sozinho"],["WINS","","WINS — Windows Internet Name Service (serviço de nomes do Windows): antigo serviço de nomes NetBIOS, substituído pelo DNS"],["NTFS","","NTFS — New Technology File System (sistema de arquivos da tecnologia NT): sistema de arquivos do Windows, com permissões por ACL"],["NTLM","","NTLM — NT LAN Manager (gerenciador de LAN do NT): autenticação antiga do Windows, mais fraca que o Kerberos"],["LDAP","","LDAP — Lightweight Directory Access Protocol (protocolo leve de acesso a diretório): protocolo para consultar e alterar o AD (porta 389)"],["hash","","hash — “resumo”: impressão digital de um dado; no Windows, a forma como a senha é guardada"],["SIEM","","SIEM — Security Information and Event Management (gestão de informações e eventos de segurança): sistema que junta e analisa os logs de segurança"],["WDAC","","WDAC — Windows Defender Application Control (controle de aplicativos do Windows Defender): lista de programas autorizados a executar"],["ACPI","","ACPI — Advanced Configuration and Power Interface (interface avançada de configuração e energia): o \"botão de desligar\": pede ao sistema para desligar direito"],["WSUS","","WSUS — Windows Server Update Services (serviços de atualização do Windows Server): servidor que distribui as atualizações do Windows na rede"],["JSON","","JSON — JavaScript Object Notation (notação de objetos do JavaScript): formato de texto para dados estruturados (muitos arquivos de configuração e respostas de API usam)"],["YAML","","YAML — YAML Ain't Markup Language: formato de configuração por indentação (o netplan usa)"],["RHEL","","RHEL — Red Hat Enterprise Linux: o Linux corporativo da Red Hat, de que o Rocky é compatível"],["SRPM","","SRPM — Source RPM (RPM de código-fonte): pacote com o código-fonte e a receita para gerar os pacotes binários"],["SACL","","SACL — System Access Control List (lista de controle de acesso do sistema): parte da segurança de um objeto que diz quais acessos geram evento de auditoria"],["LUKS","","LUKS — Linux Unified Key Setup (padrão de chave unificado do Linux): formato de disco cifrado do Linux, com várias chaves de acesso para a mesma chave-mestra"],["NRPT","","NRPT — Name Resolution Policy Table (tabela de política de resolução de nomes): regras por GPO que dizem ao Windows como resolver e validar certos nomes"],["CIDR","","CIDR — Classless Inter-Domain Routing (roteamento entre domínios sem classes): notação /24 da máscara: quantos bits do IP são a rede"],["EDNS","","EDNS — Extension Mechanisms for DNS (mecanismos de extensão do DNS): extensão que permite respostas DNS maiores"],["UEFI","","UEFI — Unified Extensible Firmware Interface (interface unificada de firmware extensível): o firmware moderno que substitui a BIOS"],["ADWS","","ADWS — Active Directory Web Services (serviços web do Active Directory): serviço que o PowerShell do AD usa para conversar com o DC"],["TAP","","TAP — Termo de Abertura do Projeto: documento que autoriza o projeto e registra objetivo, escopo e responsáveis"],["CAB","","CAB — Change Advisory Board (comitê consultivo de mudanças): grupo que avalia e aprova mudanças de risco"],["BIA","","BIA — Business Impact Analysis (análise de impacto no negócio): estudo do quanto custa cada serviço parado e por quanto tempo é tolerável"],["RPO","","RPO — Recovery Point Objective (objetivo de ponto de recuperação): quanto de dados a empresa aceita perder, medido em tempo"],["RTO","","RTO — Recovery Time Objective (objetivo de tempo de recuperação): quanto tempo a empresa aceita ficar parada até restaurar"],["PMI","","PMI — Project Management Institute (Instituto de Gerenciamento de Projetos): associação que publica o PMBOK"],["ISO(?=[ /]?(?:IEC|\\d{4,5}|9001|27\\d{3}))","","ISO — International Organization for Standardization (Organização Internacional de Normalização): entidade que publica normas internacionais (ex.: ISO/IEC 27001)"],["IEC","","IEC — International Electrotechnical Commission (Comissão Eletrotécnica Internacional): entidade que publica normas em conjunto com a ISO"],["CSF","","CSF — Cybersecurity Framework (estrutura de cibersegurança): framework do NIST que organiza a segurança em funções (governar, identificar, proteger, detectar, responder, recuperar)"],["CIS","","CIS — Center for Internet Security (Centro para Segurança da Internet): entidade que publica os CIS Benchmarks, guias de configuração segura"],["TIC","","TIC — Tecnologia da Informação e Comunicação: o conjunto de sistemas, redes e serviços de informação da organização"],["CVE(?=-\\d)","","CVE — Common Vulnerabilities and Exposures (vulnerabilidades e exposições comuns): identificador público de uma falha de segurança (ex.: CVE-2017-0144)"],["GPO","","GPO — Group Policy Object (objeto de Política de Grupo): conjunto de configurações aplicado a usuários ou computadores do domínio"],["GPP","","GPP — Group Policy Preferences (Preferências de Política de Grupo): parte da GPO que configura sem travar (unidades, atalhos, impressoras)"],["CSE","","CSE — Client-Side Extension (extensão do lado do cliente): componente do Windows que aplica um tipo de configuração da GPO"],["PDC","","PDC — Primary Domain Controller (controlador de domínio primário): no AD atual, o papel FSMO PDC Emulator: hora, senhas recentes e edição de GPO"],["RID","","RID — Relative Identifier (identificador relativo): parte final do SID; o RID Master distribui blocos deles aos DCs"],["SID","","SID — Security Identifier (identificador de segurança): número único de cada conta ou grupo; é o que as ACLs guardam, não o nome"],["USN","","USN — Update Sequence Number (número de sequência de atualização): contador de mudanças de cada DC, base da replicação"],["DRS","","DRS — Directory Replication Service (serviço de replicação de diretório): protocolo que os DCs usam para replicar o AD"],["UPN","","UPN — User Principal Name (nome principal do usuário): login no formato usuario@dominio"],["PSO","","PSO — Password Settings Object (objeto de configurações de senha): o objeto que guarda uma FGPP"],["ABE","","ABE — Access-Based Enumeration (enumeração baseada em acesso): a listagem mostra só o que o usuário pode abrir (a proteção continua sendo a ACL)"],["DNS","","DNS — Domain Name System (Sistema de Nomes de Domínio): traduz nomes em endereços IP (e localiza os serviços do domínio)"],["SRV(?![\\d{])","","SRV — Service record (registro de serviço): registro DNS que diz onde está um serviço (host, porta, prioridade)"],["PTR","","PTR — Pointer record (registro ponteiro): registro DNS reverso: endereço IP → nome"],["SOA","","SOA — Start of Authority (início de autoridade): registro DNS com os dados de controle da zona"],["TTL","","TTL — Time To Live (tempo de vida): por quanto tempo uma resposta pode ficar em cache"],["RPZ","","RPZ — Response Policy Zone (zona de política de resposta): recurso do BIND para bloquear ou reescrever respostas DNS"],["ISC","","ISC — Internet Systems Consortium (consórcio de sistemas da internet): organização que mantém o Kea e o BIND"],["LAN(?! Manager)","","LAN — Local Area Network (rede local): a rede interna do laboratório, onde ficam o domínio e os clientes"],["NAT","","NAT — Network Address Translation (tradução de endereços de rede): troca o endereço interno pelo externo; no VirtualBox, dá internet e acesso remoto às VMs"],["MAC","","MAC — Media Access Control (controle de acesso ao meio): endereço físico gravado na placa de rede"],["ARP","","ARP — Address Resolution Protocol (protocolo de resolução de endereços): descobre o MAC a partir do IP na rede local"],["TCP","","TCP — Transmission Control Protocol (protocolo de controle de transmissão): transporte com conexão e confirmação de entrega"],["UDP","","UDP — User Datagram Protocol (protocolo de datagrama do usuário): transporte sem conexão, mais leve (DNS, DHCP, NTP)"],["NTP","","NTP — Network Time Protocol (protocolo de hora da rede): sincroniza o relógio dos equipamentos"],["VPN","","VPN — Virtual Private Network (rede privada virtual): túnel criptografado que liga redes ou usuários pela internet"],["SMB","","SMB — Server Message Block (bloco de mensagem do servidor): protocolo de compartilhamento de arquivos e impressoras usado pelas redes Windows"],["ACL","","ACL — Access Control List (lista de controle de acesso): lista de quem pode o quê num arquivo, pasta ou objeto"],["ACE","","ACE — Access Control Entry (entrada de controle de acesso): cada linha da ACL: um grupo e uma permissão"],["UID","","UID — User Identifier (identificador de usuário): número do usuário no Linux"],["GID","","GID — Group Identifier (identificador de grupo): número do grupo no Linux"],["UNC","","UNC — Universal Naming Convention (convenção universal de nomes): caminho de rede no formato \\\\servidor\\compartilhamento"],["DFS","","DFS — Distributed File System (sistema de arquivos distribuído): caminho único para pastas que podem estar em vários servidores"],["RDC","","RDC — Remote Differential Compression (compressão diferencial remota): técnica do DFS-R que envia só os blocos alterados"],["SMS","","SMS — Storage Migration Service (serviço de migração de armazenamento): ferramenta da Microsoft para migrar servidores de arquivos"],["KDC","","KDC — Key Distribution Center (centro de distribuição de chaves): serviço do Kerberos (no DC) que emite os tíquetes"],["TGT","","TGT — Ticket-Granting Ticket (tíquete que concede tíquetes): o primeiro tíquete do Kerberos, recebido no logon"],["TLS","","TLS — Transport Layer Security (segurança da camada de transporte): criptografia das conexões de rede"],["NLA","","NLA — Network Level Authentication (autenticação no nível da rede): o RDP exige login antes de abrir a sessão gráfica"],["UAC","","UAC — User Account Control (Controle de Conta de Usuário): pede confirmação antes de uma ação com privilégio de administrador"],["SSO","","SSO — Single Sign-On (login único): entrar uma vez e acessar vários serviços"],["TPM","","TPM — Trusted Platform Module (módulo de plataforma confiável): chip (ou versão virtual) que guarda chaves de criptografia"],["VDI","","VDI — VirtualBox Disk Image (imagem de disco do VirtualBox): o arquivo que é o disco da VM"],["EFI","","EFI — Extensible Firmware Interface (interface de firmware extensível): o firmware moderno (UEFI) que substitui a BIOS"],["RDP","","RDP — Remote Desktop Protocol (protocolo de área de trabalho remota): acesso gráfico remoto ao Windows"],["SSH","","SSH — Secure Shell (shell seguro): acesso remoto criptografado ao terminal do Linux"],["GUI","","GUI — Graphical User Interface (interface gráfica do usuário): janelas e cliques, em vez de comandos"],["WMI","","WMI — Windows Management Instrumentation (instrumentação de gerenciamento do Windows): interface para consultar e administrar o Windows por scripts"],["RPC","","RPC — Remote Procedure Call (chamada de procedimento remoto): forma de um programa executar funções em outro computador"],["VSS","","VSS — Volume Shadow Copy Service (serviço de cópias de sombra de volume): tira uma \"foto\" consistente dos arquivos para o backup"],["MSI","","MSI — Microsoft Installer (instalador da Microsoft): pacote de instalação que uma GPO consegue distribuir"],["NPS","","NPS — Network Policy Server (servidor de políticas de rede): o RADIUS da Microsoft, usado para Wi-Fi e VPN autenticados pelo AD"],["XML","","XML — Extensible Markup Language (linguagem de marcação extensível): formato de texto com marcas, usado em relatórios e preferências de GPO"],["CSV","","CSV — Comma-Separated Values (valores separados por vírgula): tabela em texto, uma linha por registro"],["LTS","","LTS — Long-Term Support (suporte de longo prazo): versão do Ubuntu com atualizações por 5 anos ou mais"],["WSL","","WSL — Windows Subsystem for Linux (subsistema Windows para Linux): roda um Linux dentro do Windows"],["PKI","","PKI — Public Key Infrastructure (infraestrutura de chaves públicas): conjunto de CA, certificados e regras que permite confiar em chaves de terceiros"],["ESU","","ESU — Extended Security Updates (atualizações de segurança estendidas): programa pago que continua entregando correções de segurança para um Windows fora do suporte"],["PXE","","PXE — Preboot Execution Environment (ambiente de execução pré-inicialização): inicializar o computador pela rede, sem disco"],["ufw","","ufw — Uncomplicated Firewall (firewall descomplicado): firewall do Ubuntu, com regras simples"],["Kea","","Kea: servidor DHCP da ISC, configurado em JSON"],["DLZ","","DLZ — Dynamically Loadable Zones (zonas carregáveis dinamicamente): módulo do BIND que lê as zonas direto do banco do Samba AD"],["SPN","","SPN — Service Principal Name (nome principal de serviço): nome que o Kerberos usa para achar a conta de um serviço"],["(?<=NIST )SP","","SP — Special Publication (publicação especial): série de guias técnicos do NIST (ex.: SP 800-53)"],["(?<!Azure )AD","","AD — Active Directory (diretório ativo): serviço de diretório que guarda usuários, computadores, grupos e políticas do domínio"],["DC","","DC — Domain Controller (controlador de domínio): servidor que guarda uma cópia do AD e autentica usuários e computadores"],["GC","","GC — Global Catalog (Catálogo Global): índice parcial de todos os objetos da floresta, usado no logon e em buscas"],["OU","","OU — Organizational Unit (unidade organizacional): contêiner do AD para organizar objetos, vincular GPOs e delegar administração"],["IP","","IP — Internet Protocol (protocolo da internet): endereço numérico de cada equipamento na rede"],["(?<=, )AP(?=,)","","AP — Access Point (ponto de acesso): equipamento que dá acesso à rede sem fio"],["HA","","HA — High Availability (alta disponibilidade): o serviço continua no ar mesmo se um servidor cair"],["VM","","VM — Virtual Machine (máquina virtual): computador simulado dentro do VirtualBox"]]};
/* ===== Fixação — Quiz final, Flashcards e Glossário + interações da aba 🧠 Fixação das lições =====
 * Dados: window.FIXDATA (gerado no build por common/fixacao.py a partir das lições).
 *   q: [pergunta, [alternativas], certa, explicação, lição]   f: [frente, verso, lição]
 *   g: [termo, definição, [lições]]   l: [[lição, rótulo]]   groups: [[id, rótulo, [lições]]]
 * Textos já vêm em HTML seguro; os {{TOKENS}} da bancada são trocados na hora de mostrar.
 * © 2026 Prof. Daniel Santos · Grupo Iconne · CC BY-NC-SA 4.0                                    */
var FIX = (function () {
  var D = window.FIXDATA || { q: [], f: [], g: [], l: [], groups: [] };
  var KEY = (window.COURSE_KEY || 'lab') + '.fix.';
  function q(s, r) { return (r || document).querySelector(s); }
  function qq(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function R(t) { return window.LABAPI && window.LABAPI.repl ? window.LABAPI.repl(t) : t; }
  function get(k, d) { try { var v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v); } catch (x) { return d; } }
  function put(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (x) { /* sem armazenamento: vale só nesta visita */ } }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function txt(h) { var d = document.createElement('div'); d.innerHTML = h; return (d.textContent || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  var LBL = {}; D.l.forEach(function (x) { LBL[x[0]] = x[1]; });
  var HASH = {};
  function short(k) { var l = LBL[k] || k; var m = /^(L\d+|NM|PM|P\d)\s·/.exec(l); return m ? m[1] : (k === 'AR' ? 'Acesso' : k === 'PM' ? 'Projeto' : l); }
  function hashOf(k) {   // lição → âncora da página (pelo rótulo "Lx · …" casado com data-n / data-nav)
    if (HASH[k] !== undefined) return HASH[k];
    var l = LBL[k] || '', m = /^(L\d+)\s·/.exec(l), a = null;
    if (m) a = q('article.view[data-n="' + m[1] + '"]');
    if (!a) a = qq('article.view').filter(function (v) { return v.getAttribute('data-nav') && l.indexOf(v.getAttribute('data-nav')) >= 0; })[0] || null;
    return (HASH[k] = a ? a.getAttribute('data-h') : '');
  }
  function sel(id, cur, withAll) {   // <select> de recorte: tudo · grupos · lições
    var h = '<select id="' + id + '" class="fxsel" aria-label="Recorte">';
    if (withAll) h += '<option value="all">📚 Todo o curso</option>';
    D.groups.forEach(function (g) { h += '<option value="g:' + g[0] + '"' + (cur === 'g:' + g[0] ? ' selected' : '') + '>' + g[1] + '</option>'; });
    h += '<optgroup label="Uma lição">';
    D.l.forEach(function (x) { h += '<option value="' + x[0] + '"' + (cur === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; });
    return h + '</optgroup></select>';
  }
  function inCut(k, cut) {
    if (!cut || cut === 'all') return true;
    if (cut.indexOf('g:') === 0) { var g = D.groups.filter(function (x) { return 'g:' + x[0] === cut; })[0]; return !!g && g[2].indexOf(k) >= 0; }
    return k === cut;
  }

  /* ---------- Quiz final ---------- */
  var QZ = { cut: get('qcut', 'all'), n: get('qn', 20), list: [], i: 0, ok: 0, ans: null, miss: {} };
  function qStart() {
    var pool = D.q.filter(function (x) { return inCut(x[4], QZ.cut); });
    QZ.list = mix(pool).slice(0, QZ.n > 0 ? QZ.n : pool.length); QZ.i = 0; QZ.ok = 0; QZ.ans = null; QZ.miss = {};
    qRender();
  }
  function qRender() {
    var box = q('#fxq'); if (!box) return;
    var total = D.q.filter(function (x) { return inCut(x[4], QZ.cut); }).length;
    var h = '<div class="fxbar">' + sel('fxqCut', QZ.cut, true) +
      '<select id="fxqN" class="fxsel" aria-label="Quantas questões">' + [10, 20, 40, 0].map(function (n) { return '<option value="' + n + '"' + (QZ.n === n ? ' selected' : '') + '>' + (n ? n + ' questões' : 'Todas (' + total + ')') + '</option>'; }).join('') + '</select>' +
      '<button type="button" class="fxgo" id="fxqGo">↺ Recomeçar</button><span class="fxn">' + total + ' no recorte</span></div>';
    if (!QZ.list.length) { box.innerHTML = h + '<p class="mut">Nenhuma questão neste recorte.</p>'; return bindBar(box); }
    if (QZ.i >= QZ.list.length) {
      var pct = Math.round(100 * QZ.ok / QZ.list.length), ks = Object.keys(QZ.miss);
      h += '<div class="card fxres"><h2>Resultado: ' + QZ.ok + ' / ' + QZ.list.length + ' (' + pct + '%)</h2><p>' +
        (pct >= 80 ? '🏆 Excelente.' : pct >= 60 ? '👍 Bom — revise os pontos abaixo.' : '📚 Volte às lições abaixo (abas Teoria e Fixação) e tente de novo.') + '</p>';
      if (ks.length) {
        h += '<p class="mut small">Onde você errou:</p><ul class="fxrev">' + ks.sort(function (a, b) { return QZ.miss[b] - QZ.miss[a]; }).map(function (k) {
          var hh = hashOf(k); return '<li>' + (hh ? '<a href="#' + hh + '">' + R(LBL[k] || 'Geral') + '</a>' : R(LBL[k] || 'Geral')) + ' — ' + QZ.miss[k] + ' erro(s)' + (k !== 'G' ? ' · <button type="button" class="fxlink" data-cut="' + k + '">treinar só esta</button>' : '') + '</li>';
        }).join('') + '</ul>';
      }
      box.innerHTML = h + '</div>'; return bindBar(box);
    }
    var x = QZ.list[QZ.i];
    h += '<div class="qzh"><span>Questão ' + (QZ.i + 1) + ' de ' + QZ.list.length + ' · <span class="chip fxk">' + R(short(x[4])) + '</span></span><span>Acertos: ' + QZ.ok + '</span></div>' +
      '<div class="bar" style="margin-bottom:14px"><i style="width:' + Math.round(100 * QZ.i / QZ.list.length) + '%"></i></div>' +
      '<div class="mq' + (QZ.ans != null ? ' done' : '') + '"><div class="q">' + R(x[0]) + '</div><ol>';
    x[1].forEach(function (o, i) { var c = QZ.ans == null ? '' : (i === x[2] ? ' r' : (i === QZ.ans ? ' w' : '')); h += '<li class="' + c + '" data-i="' + i + '" tabindex="0">' + R(o) + '</li>'; });
    h += '</ol><div class="exp">' + R(x[3]) + '</div></div>';
    if (QZ.ans != null) h += '<div class="ctr" style="justify-content:flex-end"><button class="btn pri" id="fxqN2" type="button">' + (QZ.i + 1 < QZ.list.length ? 'Próxima →' : 'Ver resultado') + '</button></div>';
    box.innerHTML = h; bindBar(box);
    qq('.mq li', box).forEach(function (li) {
      function pick() { if (QZ.ans != null) return; QZ.ans = +li.getAttribute('data-i'); if (QZ.ans === x[2]) QZ.ok++; else QZ.miss[x[4]] = (QZ.miss[x[4]] || 0) + 1; qRender(); var n = q('#fxqN2'); if (n) n.focus({ preventScroll: true }); }
      li.addEventListener('click', pick);
      li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    });
    var nb = q('#fxqN2'); if (nb) nb.addEventListener('click', function () { QZ.i++; QZ.ans = null; qRender(); });
  }
  function bindBar(box) {
    var c = q('#fxqCut', box), n = q('#fxqN', box), g = q('#fxqGo', box);
    if (c) c.addEventListener('change', function () { QZ.cut = c.value; put('qcut', QZ.cut); qStart(); });
    if (n) n.addEventListener('change', function () { QZ.n = +n.value; put('qn', QZ.n); qStart(); });
    if (g) g.addEventListener('click', qStart);
    qq('.fxlink[data-cut]', box).forEach(function (b) { b.addEventListener('click', function () { QZ.cut = b.getAttribute('data-cut'); put('qcut', QZ.cut); qStart(); }); });
  }

  /* ---------- Flashcards ---------- */
  var FC = { cut: get('fcut', 'all'), known: get('fknown', {}), list: [], i: 0, flip: false, all: false };
  function fBuild() {
    FC.list = D.f.map(function (x, i) { return i; }).filter(function (i) { return inCut(D.f[i][2], FC.cut) && (FC.all || !FC.known[i]); });
    if (FC.i >= FC.list.length) FC.i = 0;
  }
  function fRender() {
    var box = q('#fxf'); if (!box) return;
    var nCut = D.f.filter(function (x) { return inCut(x[2], FC.cut); }).length;
    var nKnown = D.f.filter(function (x, i) { return inCut(x[2], FC.cut) && FC.known[i]; }).length;
    var h = '<div class="fxbar">' + sel('fxfCut', FC.cut, true) +
      '<label class="fxchk"><input type="checkbox" id="fxfAll"' + (FC.all ? ' checked' : '') + '> mostrar os que já sei</label>' +
      '<span class="fxn">' + nKnown + ' de ' + nCut + ' marcados “já sei”</span></div>';
    if (!FC.list.length) {
      box.innerHTML = h + '<div class="card"><p>🎉 Nenhum cartão pendente neste recorte.</p><button type="button" class="fxgo" id="fxfReset">Desmarcar “já sei” deste recorte</button></div>';
      return fBind(box);
    }
    var i = FC.list[FC.i], c = D.f[i];
    h += '<div class="fcw"><div class="fc' + (FC.flip ? ' flip' : '') + '" id="fxfCard" tabindex="0" role="button" aria-label="Virar cartão"><div class="fr"><div class="ft1">' + R(c[0]) + '</div><small>clique para virar · ' + R(short(c[2])) + '</small></div><div class="bk"><div class="ft2">' + R(c[1]) + '</div><small>' + R(c[0]) + '</small></div></div></div>' +
      '<div class="ctr"><button class="btn" id="fxfPrev" type="button">← Anterior</button><span class="chip">' + (FC.i + 1) + ' / ' + FC.list.length + '</span><button class="btn" id="fxfNext" type="button">Próximo →</button>' +
      '<button class="btn" id="fxfShuf" type="button">🔀 Embaralhar</button><button class="btn' + (FC.known[i] ? ' pri' : '') + '" id="fxfKnow" type="button">' + (FC.known[i] ? '✓ Já sei' : '☐ Já sei') + '</button></div>';
    box.innerHTML = h; fBind(box);
  }
  function fGo(d) { FC.flip = false; if (FC.list.length) FC.i = (FC.i + d + FC.list.length) % FC.list.length; fRender(); }
  function fBind(box) {
    var c = q('#fxfCut', box); if (c) c.addEventListener('change', function () { FC.cut = c.value; put('fcut', FC.cut); FC.i = 0; FC.flip = false; fBuild(); fRender(); });
    var a = q('#fxfAll', box); if (a) a.addEventListener('change', function () { FC.all = a.checked; fBuild(); fRender(); });
    var r = q('#fxfReset', box); if (r) r.addEventListener('click', function () { D.f.forEach(function (x, i) { if (inCut(x[2], FC.cut)) delete FC.known[i]; }); put('fknown', FC.known); fBuild(); fRender(); });
    var card = q('#fxfCard', box); if (card) card.addEventListener('click', function () { FC.flip = !FC.flip; card.classList.toggle('flip', FC.flip); });
    var p = q('#fxfPrev', box); if (p) p.addEventListener('click', function () { fGo(-1); });
    var n = q('#fxfNext', box); if (n) n.addEventListener('click', function () { fGo(1); });
    var s = q('#fxfShuf', box); if (s) s.addEventListener('click', function () { var cur = FC.list; FC.list = mix(cur); FC.i = 0; FC.flip = false; fRender(); });
    var k = q('#fxfKnow', box); if (k) k.addEventListener('click', function () {
      var i = FC.list[FC.i]; if (FC.known[i]) delete FC.known[i]; else FC.known[i] = 1; put('fknown', FC.known);
      if (FC.known[i] && !FC.all) { FC.list.splice(FC.i, 1); if (FC.i >= FC.list.length) FC.i = 0; FC.flip = false; } fRender();
    });
  }

  /* ---------- Glossário ---------- */
  var GL = { cut: 'all', f: '' };
  function gRender(keepInput) {
    var box = q('#fxg'); if (!box) return;
    if (!keepInput || !q('#fxgQ', box)) {
      box.innerHTML = '<div class="fxbar"><input class="glq" id="fxgQ" type="search" placeholder="Filtrar termos…" aria-label="Filtrar glossário" value="">' + sel('fxgCut', GL.cut, true) + '<span class="fxn" id="fxgN"></span></div><dl class="gl" id="fxgL"></dl>';
      var i = q('#fxgQ', box); i.value = GL.f;
      i.addEventListener('input', function () { GL.f = i.value; gRender(true); });
      q('#fxgCut', box).addEventListener('change', function (e) { GL.cut = e.target.value; gRender(true); });
    }
    var f = GL.f.trim().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    var L = D.g.filter(function (g) {
      if (GL.cut !== 'all' && !g[2].some(function (k) { return inCut(k, GL.cut); })) return false;
      return !f || txt(R(g[0]) + ' ' + R(g[1])).indexOf(f) >= 0;
    });
    q('#fxgL', box).innerHTML = L.map(function (g) {
      var tags = g[2].map(function (k) { var h = hashOf(k); return h ? '<a class="chip fxk" href="#' + h + '" title="' + R(LBL[k] || k) + '">' + R(short(k)) + '</a>' : ''; }).join(' ');
      return '<dt>' + R(g[0]) + (tags ? ' ' + tags : '') + '</dt><dd>' + R(g[1]) + '</dd>';
    }).join('') || '<dd>Nenhum termo encontrado.</dd>';
    q('#fxgN', box).textContent = L.length + ' de ' + D.g.length + ' termos';
  }

  /* ---------- aba 🧠 Fixação das lições (funciona também nas lições carregadas sob demanda) ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var c = t.closest && t.closest('.fxc'); if (c) { c.classList.toggle('on'); return; }
    var cp = t.closest && t.closest('.fxcp');
    if (cp) {
      var code = cp.parentNode.querySelector('code'), v = R(code ? code.textContent : '');
      if (window.LABAPI && window.LABAPI.copyText) window.LABAPI.copyText(v, cp);
      else if (navigator.clipboard) navigator.clipboard.writeText(v);
      return;
    }
    var g = t.closest && t.closest('[data-fxgo]');
    if (g) { QZ.cut = g.getAttribute('data-fxgo'); put('qcut', QZ.cut); qStart(); location.hash = 'quiz'; }
  });
  document.addEventListener('keydown', function (e) {
    var v = q('article.view.on'); if (!v || v.getAttribute('data-h') !== 'flashcards') return;
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === ' ') { e.preventDefault(); var c = q('#fxfCard'); if (c) c.click(); }
    else if (e.key === 'ArrowRight') fGo(1); else if (e.key === 'ArrowLeft') fGo(-1);
  });

  /* dica ao passar o mouse nos termos do que o navegador monta (templates do Projeto): 1ª ocorrência de cada termo no bloco */
  var TT = null;
  function tipify(root) {
    if (!root || !D.tt) return;
    if (!TT) TT = D.tt.map(function (x) { try { return [new RegExp('(?<![\\w{.@\\\\-])(?:' + x[0] + ')(?![\\w}@-])', x[1]), x[2]]; } catch (e) { return null; } }).filter(Boolean);
    var done = {}, w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      for (var p = n.parentNode; p && p !== root; p = p.parentNode) if (/^(ABBR|CODE|PRE|TEXTAREA|SELECT|OPTION|BUTTON|SCRIPT|STYLE|INPUT|H1|H2|H3)$/.test(p.tagName) || (p.classList && p.classList.contains('migbdg'))) return NodeFilter.FILTER_REJECT;
      return n.nodeValue.trim().length > 1 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP; } });
    var nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(function (n) {
      for (var guard = 0; n && guard < 20; guard++) {     /* vários termos no mesmo texto: um de cada vez, da esquerda para a direita */
        var txt = n.nodeValue, best = null;
        TT.forEach(function (t, i) { if (done[i]) return; var m = t[0].exec(txt); if (m && (!best || m.index < best.m.index)) best = { m: m, i: i }; });
        if (!best) return;
        done[best.i] = 1;
        var a = document.createElement('abbr'); a.className = 'tt'; a.title = TT[best.i][1]; a.textContent = best.m[0];
        var rest = n.splitText(best.m.index); rest.nodeValue = rest.nodeValue.slice(best.m[0].length); n.parentNode.insertBefore(a, rest);
        n = rest;
      }
    });
  }
  function refresh() { qRender(); fRender(); gRender(true); }
  function init() { qStart(); fBuild(); fRender(); gRender(false); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  return { refresh: refresh, start: qStart, tipify: tipify };
})();

window.JDATA = {"course":"l","lessons":{"acesso-ssh":{"k":"AR","unit":"matriz","srv":["SRV1"],"svc":[],"stage":0,"label":"Acesso remoto: Rede NAT + SSH/RDP","quando":"Semana 1"},"base":{"k":"L0","unit":"matriz","srv":["SRV1"],"svc":["dns"],"stage":0,"label":"L0 · Preparar o servidor (base)","quando":"Semana 1"},"samba-ad":{"k":"L1","unit":"matriz","srv":["SRV1"],"svc":["dns","ad"],"stage":1,"label":"L1 · Samba AD DC — o domínio","quando":"Mês 1"},"dns":{"k":"L2","unit":"matriz","srv":["SRV1"],"svc":["dns","ad"],"stage":2,"label":"L2 · DNS do domínio","quando":"Mês 1"},"dhcp":{"k":"L3","unit":"matriz","srv":["SRV1"],"svc":["dhcp","dns"],"stage":3,"label":"L3 · DHCP (Kea) e ingresso","quando":"Mês 2"},"ous-grupos":{"k":"L4","unit":"matriz","srv":["SRV1"],"svc":["ad"],"stage":4,"label":"L4 · OUs, usuários e grupos","quando":"Mês 2"},"gpo":{"k":"L5","unit":"matriz","srv":["SRV1"],"svc":["gpo","ad"],"stage":5,"label":"L5 · GPO — no terminal","quando":"Mês 3"},"guia-gpos":{"k":"GG","unit":"matriz","srv":["SRV1"],"svc":["gpo"],"stage":5.5,"label":"Guia: 50 GPOs por tipo","quando":"Meses 3 a 6"},"permissoes":{"k":"L6","unit":"matriz","srv":["SRV1"],"svc":["files","ad"],"stage":6,"label":"L6 · Permissões Linux + Samba","quando":"Mês 4"},"abe":{"k":"L7","unit":"matriz","srv":["SRV1"],"svc":["files"],"stage":7,"label":"L7 · Ocultar pastas (ABE)","quando":"Mês 4"},"backup":{"k":"L8","unit":"matriz","srv":["SRV1"],"svc":["backup","ad"],"stage":8,"label":"L8 · Backup do Samba AD","quando":"Mês 6"},"hardening":{"k":"L9","unit":"matriz","srv":["SRV1","CLI1"],"svc":["laps","gpo"],"stage":9,"label":"L9 · Hardening + LAPS","quando":"Ano 1"},"projeto":{"k":"PM","unit":"matriz","srv":["SRV1","SRV2","SRV3"],"svc":["ad","dns","dhcp","dfs","files"],"stage":9.5,"label":"PM · Visão geral e identificação","quando":"Ano 2"},"fsmo":{"k":"L10","unit":"matriz","srv":["SRV2"],"svc":["ad","dns"],"stage":10,"label":"L10 · 2º DC, DNS redundante e FSMO","quando":"Ano 2 · onda 1"},"srv03":{"k":"L11","unit":"matriz","srv":["SRV3","SRV2"],"svc":["dhcp","ad","dns"],"stage":11,"label":"L11 · srv03: 3º DC, DNS cruzado e Kea em HA","quando":"Ano 2 · onda 2"},"dfs":{"k":"L12","unit":"matriz","srv":["SRV2","SRV3","SRV1"],"svc":["dfs","files","gpo"],"stage":12,"label":"L12 · Arquivos: do srv01 para o DFS no Samba","quando":"Ano 2 · onda 3"},"descom-1":{"k":"L13","unit":"matriz","srv":["SRV1","SRV2","SRV3"],"svc":["backup","files","gpo"],"stage":13,"label":"L13 · Descomissionar o srv01 (1): serviços restantes","quando":"Ano 2 · onda 4"},"descom-2":{"k":"L14","unit":"matriz","srv":["SRV1"],"svc":["ad","dns"],"stage":14,"label":"L14 · Descomissionar o srv01 (2): observar, rebaixar e desligar","quando":"Ano 2 · onda 5"},"filial":{"k":"L15","unit":"filial","srv":["SRVF","SRV2"],"svc":["ad","dns","dhcp","backup"],"stage":15,"label":"L15 · Filial: rede, roteador, site e DC da filial","quando":"Ano 3"},"auditoria":{"k":"X1","unit":"matriz","srv":["SRV2","SRV3"],"svc":["audit","files","ad"],"stage":16,"label":"X1 · X1 · Auditoria (full_audit + auditd)","quando":"Ano 3 · segurança"},"luks":{"k":"X2","unit":"matriz","srv":["SRV3"],"svc":["crypt","gpo"],"stage":17,"label":"X2 · X2 · Disco cifrado (LUKS)","quando":"Ano 3 · segurança"},"appcontrol":{"k":"X3","unit":"matriz","srv":["CLI1","SRV2"],"svc":["appctl","gpo"],"stage":18,"label":"X3 · X3 · Controle de execução","quando":"Ano 3 · segurança"},"ldaps":{"k":"X4","unit":"matriz","srv":["SRV2","SRV3"],"svc":["pki","ad"],"stage":19,"label":"X4 · X4 · LDAPS com CA interna","quando":"Ano 3 · segurança"},"dnssec":{"k":"X5","unit":"matriz","srv":["SRV2"],"svc":["dns","gpo"],"stage":20,"label":"X5 · X5 · DNSSEC (validação)","quando":"Ano 3 · segurança"},"web":{"k":"X6","unit":"matriz","srv":["SRV4","SRV2"],"svc":["dns","upd"],"stage":21,"label":"X6 · X6 · Intranet com nginx e HTTPS","quando":"Ano 3 · serviços"},"pxe":{"k":"X7","unit":"matriz","srv":["SRV4","SRV2"],"svc":["dhcp","upd"],"stage":22,"label":"X7 · X7 · Boot pela rede (PXE + iPXE)","quando":"Ano 3 · serviços"},"vpn":{"k":"X8","unit":"matriz","srv":["VPN","SRV4"],"svc":["dns","ad"],"stage":23,"label":"X8 · X8 · VPN com WireGuard","quando":"Ano 3 · serviços"},"wsus":{"k":"X9","unit":"matriz","srv":["SRV4","SRV2","SRV3"],"svc":["upd","gpo"],"stage":24,"label":"X9 · X9 · Atualizações: cache local e anéis","quando":"Ano 3 · serviços"},"radius":{"k":"X10","unit":"matriz","srv":["SRV4","VPN"],"svc":["ad","dns"],"stage":25,"label":"X10 · X10 · RADIUS com FreeRADIUS","quando":"Ano 3 · serviços"},"saude":{"k":"X11","unit":"matriz","srv":["SRV4","CLI1","CLI2"],"svc":["gpo","crypt"],"stage":26,"label":"X11 · X11 · Saúde dos dispositivos","quando":"Ano 3 · serviços"}},"order":["acesso-ssh","base","samba-ad","dns","dhcp","ous-grupos","gpo","guia-gpos","permissoes","abe","backup","hardening","projeto","fsmo","srv03","dfs","descom-1","descom-2","filial","auditoria","luks","appcontrol","ldaps","dnssec"],"fases":{"svc":{"rdp":"🔐 SSH (acesso remoto)","ad":"🏛️ Samba AD (DC)","dns":"🧭 DNS (Samba / BIND9)","fsmo":"👑 5 papéis FSMO","gpo":"📜 GPOs (SYSVOL)","dhcp":"📡 DHCP (Kea)","files":"📂 Arquivos (Samba)","dfsn":"🌐 MS-DFS (referrals)","rsync":"🔁 rsync (cópia)","bkp":"💾 Backup (samba-tool)","cli":"💻 estação Windows no domínio","laps":"🔑 LAPS (senha local única)","rtr":"⇄ roteamento matriz ⇄ filial","prt":"🖨️ impressão por IP","audit":"🕵️ full_audit + auditd","pki":"🏛️ CA interna (OpenSSL)","ldaps":"🔏 LDAPS","crypt":"🔐 LUKS / BitLocker","appctl":"🚦 noexec / AppLocker","web":"🌐 nginx (intranet HTTPS)","pxe":"🛰️ PXE (TFTP + iPXE)","vpn":"🛡️ VPN WireGuard","upd":"🔄 cache + anéis","radius":"📡 FreeRADIUS","health":"🩺 laudo de saúde"},"tags":{"ro":"só leitura","rw":"gravação","filho":"domínio filho","site":"site Filial","hs":"hot-standby","fo":"failover","origem":"origem","reserva":"reserva","sec":"zona assinada (DNSSEC)","val":"valida DNSSEC"},"nodes":[["SRV1","srv","matriz"],["SRV2","srv","matriz"],["SRV3","srv","matriz"],["SRV4","srv","matriz"],["VPN","rtr","link"],["CLI1","cli","matriz"],["CLI2","cli","matriz"],["RTR","rtr","link"],["SRVF","srv","filial"],["CLIF","cli","filial"]],"fases":[{"id":"F0","quando":"Semana 1","nome":"Bancada e acesso","caps":["AR","L0"],"obj":"Um servidor só, com IP fixo e acesso remoto pela Rede NAT.","notas":["VirtualBox: Rede NAT + rede interna; SSH por regra de porta","Pacotes e base do sistema (L0)"],"st":{"SRV1":["rdp"]}},{"id":"F1","quando":"Mês 1","nome":"Identidade e nomes","caps":["L1","L2"],"obj":"O {{SRV1}} vira o 1º DC: cria a floresta e o domínio {{DOM}}, com DNS integrado.","notas":["Floresta e domínio {{DOM}} criados (o 1º DC recebe os 5 papéis FSMO)","Zona reversa, registros de infraestrutura e encaminhadores (L2)"],"st":{"SRV1":["rdp","ad","dns","fsmo","gpo"]}},{"id":"F2","quando":"Mês 2","nome":"Rede automática","caps":["L3"],"obj":"O DHCP entrega IP e DNS; as estações entram no domínio.","notas":["Escopo, opções 003/006/015 e reservas"],"st":{"SRV1":["rdp","ad","dns","fsmo","gpo","dhcp"],"CLI1":["cli"],"CLI2":["cli"]}},{"id":"F3","quando":"Meses 2 a 6","nome":"Organização e políticas","caps":["L4","L5","GG"],"obj":"Nenhum servidor novo: a mudança é de organização e de regra.","notas":["OUs Empresa › Usuarios / Computadores / Grupos e delegação do reset de senha (L4)","GPOs: bloqueio de pen drive e as do guia (L5)"],"st":{"SRV1":["rdp","ad","dns","fsmo","gpo","dhcp"],"CLI1":["cli"],"CLI2":["cli"]}},{"id":"F4","quando":"Mês 4","nome":"Dados","caps":["L6","L7"],"obj":"As pastas da empresa passam a morar no servidor, com permissão por grupo.","notas":["ACL do Windows guardada pelo Samba + AGDLP (L6)","Enumeração baseada em acesso (L7)"],"st":{"SRV1":["rdp","ad","dns","fsmo","gpo","dhcp","files"],"CLI1":["cli"],"CLI2":["cli"]}},{"id":"F5","quando":"Mês 6 a Ano 1","nome":"Continuidade e segurança","caps":["L8","L9"],"obj":"Backup do domínio e senha local única em cada estação.","notas":["Timer do systemd para o backup (L8)","Firewall por placa, SSH só com chave, AppArmor/SELinux (L9)"],"st":{"SRV1":["rdp","ad","dns","fsmo","gpo","dhcp","files","bkp"],"CLI1":["cli","laps"],"CLI2":["cli","laps"]}},{"id":"F6","quando":"Ano 2","nome":"Projeto de migração","caps":["PM"],"obj":"Antes de mexer: levantamento As-Is, desenho To-Be e o gate go/no-go.","notas":["Nada muda na rede: o produto desta fase é o plano aprovado"],"st":{"SRV1":["rdp","ad","dns","fsmo","gpo","dhcp","files","bkp"],"CLI1":["cli","laps"],"CLI2":["cli","laps"]}},{"id":"F7","quando":"Ano 2 · onda 1","nome":"2º DC e FSMO","caps":["L10"],"obj":"Entra o {{SRV2}}: o logon e o DNS deixam de depender de um servidor só; os papéis FSMO mudam de casa.","notas":["O Samba não replica o SYSVOL: cópia feita à mão"],"st":{"SRV1":["rdp","ad","dns","gpo","dhcp","files","bkp"],"CLI1":["cli","laps"],"CLI2":["cli","laps"],"SRV2":["rdp","ad","dns","gpo","fsmo"]}},{"id":"F8","quando":"Ano 2 · onda 2","nome":"3º DC e DHCP redundante","caps":["L11"],"obj":"Entra o {{SRV3}}; o DHCP sai do {{SRV1}} e passa a rodar em dupla.","notas":["DNS cruzado: cada DC usa o outro como 1º servidor","Teste real: {{SRV2}} fora da rede e as estações seguem trabalhando"],"st":{"SRV1":["rdp","ad","dns","gpo","files","bkp"],"CLI1":["cli","laps"],"CLI2":["cli","laps"],"SRV2":["rdp","ad","dns","gpo","fsmo","dhcp:hs"],"SRV3":["rdp","ad","dns","gpo","dhcp:hs"]}},{"id":"F9","quando":"Ano 2 · onda 3","nome":"Arquivos sem dono","caps":["L12"],"obj":"Os dados saem do {{SRV1}} e o caminho deixa de ter nome de servidor.","notas":["As GPOs de unidade mapeada mudam de caminho uma única vez"],"st":{"SRV1":["rdp","ad","dns","gpo","files:ro","bkp"],"CLI1":["cli","laps"],"CLI2":["cli","laps"],"SRV2":["rdp","ad","dns","gpo","fsmo","dhcp:hs","files:rw","dfsn","rsync:origem"],"SRV3":["rdp","ad","dns","gpo","dhcp:hs","files:reserva","dfsn","rsync"]}},{"id":"F10","quando":"Ano 2 · onda 4","nome":"O resto do {{SRV1}}","caps":["L13"],"obj":"Inventário e migração serviço a serviço: o backup vai para o {{SRV2}}.","notas":["Configurações e scripts copiados; varredura: nada mais aponta para o {{SRV1}}"],"st":{"SRV1":["rdp","ad","dns","gpo","files:ro"],"CLI1":["cli","laps"],"CLI2":["cli","laps"],"SRV2":["rdp","ad","dns","gpo","fsmo","dhcp:hs","files:rw","dfsn","rsync:origem","bkp"],"SRV3":["rdp","ad","dns","gpo","dhcp:hs","files:reserva","dfsn","rsync"]}},{"id":"F11","quando":"Ano 2 · onda 5","nome":"{{SRV1}} sai","caps":["L14"],"obj":"Scream test, rebaixamento, saída do domínio e limpeza no AD e no DNS.","notas":["O servidor fica guardado desligado pelo prazo de retenção","Relatório de evidências encerra a mudança"],"st":{"CLI1":["cli","laps"],"CLI2":["cli","laps"],"SRV2":["rdp","ad","dns","gpo","fsmo","dhcp:hs","files:rw","dfsn","rsync:origem","bkp"],"SRV3":["rdp","ad","dns","gpo","dhcp:hs","files:reserva","dfsn","rsync"]}},{"id":"F12","quando":"Ano 3","nome":"Filial","caps":["L15"],"obj":"Rede nova, roteador até a matriz e um servidor único na filial.","notas":["Mesmo domínio {{DOM}}, com site Filial e OU da filial (o Samba AD não cria domínio filho)","Sites e sub-redes: cada estação acha o DC da própria unidade"],"st":{"CLI1":["cli","laps"],"CLI2":["cli","laps"],"SRV2":["rdp","ad","dns","gpo","fsmo","dhcp:hs","files:rw","dfsn","rsync:origem","bkp"],"SRV3":["rdp","ad","dns","gpo","dhcp:hs","files:reserva","dfsn","rsync"],"RTR":["rtr"],"SRVF":["rdp","ad:site","dns","gpo","dhcp","prt","bkp"],"CLIF":["cli"]}},{"id":"F13","quando":"Ano 3","nome":"Segurança avançada","caps":["X1","X2","X3","X4","X5"],"obj":"Nenhum servidor novo: a matriz ganha trilha de auditoria, discos cifrados, controle de execução, LDAPS e DNSSEC.","notas":["A zona do AD continua sem assinatura DNSSEC (o Samba não assina): exceção registrada","Estações recebem BitLocker e AppLocker por GPO, configurados no GPMC"],"st":{"CLI1":["cli","laps","crypt","appctl"],"CLI2":["cli","laps","crypt","appctl"],"SRV2":["rdp","ad","dns:val","gpo","fsmo","dhcp:hs","files:rw","dfsn","rsync:origem","bkp","audit","pki","ldaps","appctl"],"SRV3":["rdp","ad","dns","gpo","dhcp:hs","files:reserva","dfsn","rsync","ldaps","crypt","appctl"],"RTR":["rtr"],"SRVF":["rdp","ad:site","dns","gpo","dhcp","prt","bkp"],"CLIF":["cli"]}},{"id":"F14","quando":"Ano 3","nome":"Serviços de infraestrutura","caps":["X6","X7","X8","X9","X10","X11"],"obj":"Entra o {{SRV4}}, servidor membro de serviços (web, boot pela rede, atualizações, RADIUS), e a VM {{VPN}}, só para a VPN. Os DCs ficam só com o que é de DC.","notas":["Kea dos dois DCs aponta o boot pela rede para o {{SRV4}}","O {{SRV4}} entra no domínio como membro (winbind) para o FreeRADIUS conferir senhas"],"st":{"CLI1":["cli","laps","crypt","appctl","health"],"CLI2":["cli","laps","crypt","appctl","health"],"SRV2":["rdp","ad","dns:val","gpo","fsmo","dhcp:hs","files:rw","dfsn","rsync:origem","bkp","audit","pki","ldaps","appctl"],"SRV3":["rdp","ad","dns","gpo","dhcp:hs","files:reserva","dfsn","rsync","ldaps","crypt","appctl"],"RTR":["rtr"],"SRVF":["rdp","ad:site","dns","gpo","dhcp","prt","bkp"],"CLIF":["cli"],"SRV4":["rdp","web","pxe","upd","radius","health"],"VPN":["vpn"]}}]}};
/* ===== Jornada da Titã: topologia por lição (servidor e serviço em destaque), proposta do aluno, selos no menu =====
 * Dados: window.JDATA (gerado no build por common/narrativa.py).
 * © 2026 Prof. Daniel Santos · Grupo Iconne · CC BY-NC-SA 4.0                                                        */
var JOURNEY = (function () {
  var J = window.JDATA || { lessons: {}, order: [], course: 'w' };
  var W = J.course === 'w';
  function R(t) { return window.LABAPI && window.LABAPI.repl ? window.LABAPI.repl(t) : t; }
  function e(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var KEY = (window.COURSE_KEY || 'lab') + '.jn.';

  /* serviços em camadas: quem depende de quem (tudo começa no DNS) */
  var SVC = W ? {
    dns: 'DNS Server', ad: 'AD DS (Kerberos + Netlogon)', gpo: 'GPOs', dhcp: 'DHCP', dfs: 'DFS-N / DFS-R', files: 'File Server',
    upd: 'WSUS / WDS', quota: 'FSRM / Cotas', backup: 'Backup (WSB)', laps: 'LAPS + hardening',
    pki: 'AD CS · LDAPS', crypt: 'BitLocker', appctl: 'AppLocker · WDAC', audit: 'Auditoria (SACL)'
  } : {
    dns: 'DNS (Samba interno / BIND9)', ad: 'Samba AD (Kerberos + Netlogon)', gpo: 'GPOs (samba-tool)', dhcp: 'DHCP (Kea)', dfs: 'MS-DFS + rsync', files: 'Arquivos (Samba)',
    upd: 'Repositório / PXE', quota: 'Cotas', backup: 'Backup (samba-tool)', laps: 'LAPS + hardening',
    pki: 'CA interna · LDAPS', crypt: 'BitLocker / LUKS', appctl: 'AppLocker / noexec', audit: 'full_audit + auditd'
  };
  var LAY = [['dns'], ['ad'], ['gpo', 'dhcp', 'dfs', 'files'], ['upd', 'quota', 'backup', 'laps'], ['pki', 'crypt', 'appctl', 'audit']];

  /* quando cada servidor existe na história (capítulo = número da lição) */
  function life(id, st) {
    if (id === 'SRV1') return st < 14 ? 'on' : st < 15 ? 'off-soon' : 'gone';
    if (id === 'SRV2') return st >= 10 ? 'on' : 'future';
    if (id === 'SRV3') return st >= 11 ? 'on' : 'future';
    if (id === 'SRVF' || id === 'CLIF' || id === 'RTR') return st >= 15 ? 'on' : 'future';
    if (id === 'SRV4' || id === 'VPN') return st >= (id === 'VPN' ? 23 : 21) ? 'on' : 'future';
    return 'on';
  }
  var FUT = { SRV2: 'L10', SRV3: 'L11', SRVF: 'L15', CLIF: 'L15', RTR: 'L15', SRV4: 'X6', VPN: 'X8' };

  function svg(cfg) {
    var st = cfg.stage, hs = cfg.srv || [], hv = cfg.svc || [], unit = cfg.unit || 'matriz';
    var o = '<svg class="jsvg" viewBox="0 0 980 412" role="img" aria-label="Topologia: serviços e servidores, com o ponto da mudança em destaque">';
    /* painel 1: serviços */
    o += '<text class="jh" x="16" y="22">Serviços — quem depende de quem</text>';
    var X0 = 16, WD = 448, ys = [40, 112, 186, 262, 338], H = 44, pos = {};
    LAY.forEach(function (row, li) {
      var w = (WD - (row.length - 1) * 10) / row.length;
      row.forEach(function (k, i) { pos[k] = { x: X0 + i * (w + 10), y: ys[li], w: w }; });
    });
    var lines = [['dns', 'ad'], ['ad', 'gpo'], ['ad', 'dhcp'], ['ad', 'dfs'], ['ad', 'files'], ['gpo', 'upd'], ['files', 'quota'], ['ad', 'backup'], ['gpo', 'laps'], ['ad', 'pki'], ['gpo', 'crypt'], ['gpo', 'appctl'], ['files', 'audit']];
    lines.forEach(function (l) { var a = pos[l[0]], b = pos[l[1]]; o += '<line class="jl' + (hv.indexOf(l[1]) >= 0 && hv.indexOf(l[0]) >= 0 ? ' on' : '') + '" x1="' + (a.x + a.w / 2) + '" y1="' + (a.y + H) + '" x2="' + (b.x + b.w / 2) + '" y2="' + b.y + '"/>'; });
    Object.keys(pos).forEach(function (k) {
      var p = pos[k], on = hv.indexOf(k) >= 0;
      o += '<g class="js' + (on ? ' on' : '') + '"><rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + H + '" rx="9"/>' +
        '<text x="' + (p.x + p.w / 2) + '" y="' + (p.y + H / 2 + 4) + '" text-anchor="middle">' + e(SVC[k]) + '</text></g>';
    });
    o += '<text class="jsm" x="' + (X0 + WD / 2) + '" y="' + (ys[0] - 6) + '" text-anchor="middle">base de tudo ↓ identidade ↓ serviços ↓ gestão ↓ segurança</text>';
    /* painel 2: onde fica */
    o += '<text class="jh" x="492" y="22">Onde fica — matriz e filial</text>';
    function box(x, y, w, h, cls, title) { return '<rect class="' + cls + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="14"/><text class="jbt" x="' + (x + 12) + '" y="' + (y + 20) + '">' + title + '</text>'; }
    var dimM = unit === 'filial', dimF = unit === 'matriz';
    o += '<g class="' + (dimM ? 'jdim' : '') + '">' + box(492, 34, 300, 328, 'jun m', '🏢 MATRIZ · ' + e(R('{{LAN}}'))) + '</g>';
    o += '<g class="' + (dimF ? 'jdim' : '') + '">' + box(830, 34, 140, 328, 'jun f' + (st >= 15 ? '' : ' fut'), '🏬 FILIAL') + '</g>';
    function node(id, x, y, w, name, ip, kind) {
      var lf = life(id, st), hl = hs.indexOf(id) >= 0 && lf !== 'future', dim = (id === 'SRVF' || id === 'CLIF') ? dimF : dimM;
      var cls = 'jn ' + kind + ' ' + lf + (hl ? ' hl' : '') + (dim ? ' jdim' : '');
      var sub = lf === 'future' ? 'chega na ' + FUT[id] : lf === 'gone' ? 'desligado (L14)' : lf === 'off-soon' ? 'em desligamento' : ip;
      return '<g class="' + cls + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="50" rx="9"/>' +
        '<text class="n" x="' + (x + w / 2) + '" y="' + (y + 21) + '" text-anchor="middle">' + (kind === 'srv' ? '🖥 ' : '💻 ') + e(name) + '</text>' +
        '<text class="s" x="' + (x + w / 2) + '" y="' + (y + 38) + '" text-anchor="middle">' + e(sub) + '</text>' +
        (hl ? '<text class="pin" x="' + (x + w / 2) + '" y="' + (y - 6) + '" text-anchor="middle">📍 você mexe aqui</text>' : '') + '</g>';
    }
    /* depois da L14 o lugar do srv01 passa a ser do srv04 (servidor de serviços, X6 em diante) */
    o += (st >= 21 ? node('SRV4', 504, 84, 88, R('{{SRV4}}'), R('{{IP4}}'), 'srv') : node('SRV1', 504, 84, 88, R('{{SRV1}}'), R('{{IP1}}'), 'srv')) + node('SRV2', 598, 84, 88, R('{{SRV2}}'), R('{{IP2}}'), 'srv') + node('SRV3', 692, 84, 88, R('{{SRV3}}'), R('{{IP3}}'), 'srv');
    o += '<line class="jsw" x1="504" y1="190" x2="780" y2="190"/><text class="jsm" x="642" y="182" text-anchor="middle">switch da rede interna</text>';
    [504, 598, 692].forEach(function (x) { o += '<line class="jl" x1="' + (x + 44) + '" y1="134" x2="' + (x + 44) + '" y2="190"/>'; });
    o += node('CLI1', 524, 232, 110, R('{{CLI1}}'), 'cliente · DHCP', 'cli') + node('CLI2', 650, 232, 110, R('{{CLI2}}'), 'cliente · DHCP', 'cli');
    o += '<line class="jl" x1="579" y1="190" x2="579" y2="232"/><line class="jl" x1="705" y1="190" x2="705" y2="232"/>';
    if (st >= 21) {   /* VPN dedicada (X8): entre a "internet" e a LAN */
      var vl = life('VPN', st);
      o += '<g class="jn rtr ' + vl + (hs.indexOf('VPN') >= 0 && vl === 'on' ? ' hl' : '') + '"><rect x="780" y="232" width="68" height="40" rx="8"/><text class="n" x="814" y="256" text-anchor="middle">🛡 VPN</text></g>';
      o += '<line class="jl ' + vl + '" x1="780" y1="252" x2="760" y2="252"/>';
    }
    var rl = life('RTR', st);
    o += '<g class="jn rtr ' + rl + (hs.indexOf('SRVF') >= 0 && rl === 'on' ? ' hl' : '') + '"><rect x="780" y="300" width="68" height="40" rx="8"/><text class="n" x="814" y="324" text-anchor="middle">⇄ roteador</text></g>';
    o += '<line class="jl ' + rl + '" x1="780" y1="320" x2="760" y2="320"/><line class="jl ' + rl + '" x1="760" y1="320" x2="760" y2="190"/><line class="jl ' + rl + '" x1="848" y1="320" x2="900" y2="320"/><line class="jl ' + rl + '" x1="900" y1="320" x2="900" y2="186"/>';
    o += node('SRVF', 842, 84, 116, R('{{SRVF}}'), R('{{FIP1}}'), 'srv') + node('CLIF', 842, 186, 116, R('{{CLIF}}'), 'cliente · DHCP', 'cli');
    return o + '</svg>';
  }

  function cfgOf(h) { return J.lessons[h] || null; }
  function render(el) {
    if (el.getAttribute('data-sel')) {
      var cur = el.getAttribute('data-cur') || J.order[J.order.length - 1];
      var opts = J.order.map(function (h) { var l = J.lessons[h]; return '<option value="' + h + '"' + (h === cur ? ' selected' : '') + '>' + e(l.quando) + ' — ' + e(R(l.label)) + (l.unit === 'filial' ? ' (filial)' : '') + '</option>'; }).join('');
      var c = cfgOf(cur) || { stage: 15, srv: [], svc: [], unit: 'ambas' };
      el.innerHTML = '<div class="jselbar"><label>Capítulo <select class="fxsel">' + opts + '</select></label>' + (cur ? '<a href="#' + cur + '">abrir a lição →</a>' : '') + '</div>' + svg(c) + legend();
      el.querySelector('select').addEventListener('change', function (ev) { el.setAttribute('data-cur', ev.target.value); render(el); });
    } else {
      var c2 = cfgOf(el.getAttribute('data-h')); if (!c2) return;
      el.innerHTML = svg(c2) + legend();
    }
    el.setAttribute('data-done', '1');
  }
  function legend() {
    return '<div class="jleg"><span><i class="k hl"></i> onde a lição mexe</span><span><i class="k on"></i> já existe</span><span><i class="k fut"></i> ainda não existe (futuro)</span><span><i class="k gone"></i> desligado</span><span><i class="k svc"></i> serviço envolvido</span></div>';
  }
  function scan(root) { Array.prototype.forEach.call((root || document).querySelectorAll('.jtopo'), function (el) { if (!el.getAttribute('data-done')) render(el); }); }
  function refresh() { Array.prototype.forEach.call(document.querySelectorAll('.jtopo'), render); }

  /* proposta do aluno (antes de ver a solução) */
  document.addEventListener('input', function (ev) {
    var t = ev.target; if (!t.matches || !t.matches('textarea[data-jk]')) return;
    try { localStorage.setItem(KEY + t.getAttribute('data-jk'), t.value); } catch (x) { }
  });
  function loadNotes(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll('textarea[data-jk]:not([data-ld])'), function (t) {
      try { var v = localStorage.getItem(KEY + t.getAttribute('data-jk')); if (v) t.value = v; } catch (x) { }
      t.setAttribute('data-ld', '1');
    });
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-jgo]'); if (!b) return;
    var v = b.closest('article.view'), sec = b.closest('section.lt'); if (!v || !sec) return;
    var all = Array.prototype.slice.call(sec.parentElement.querySelectorAll(':scope > section.lt')), btns = sec.parentElement.querySelectorAll('.ltabs button');
    var i = all.indexOf(sec); if (btns[i + 1]) { btns[i + 1].click(); btns[i + 1].scrollIntoView({ block: 'nearest' }); }
  });

  /* selo MATRIZ/FILIAL no menu lateral */
  function navChips() {
    Array.prototype.forEach.call(document.querySelectorAll('#nav a.ni[data-h]'), function (a) {
      if (a.querySelector('.ju')) return;
      var v = document.querySelector('article.view[data-h="' + a.getAttribute('data-h') + '"]'), u = v && v.getAttribute('data-unit');
      if (!u) return;
      var s = document.createElement('span'); s.className = 'ju u-' + u; s.textContent = u === 'filial' ? 'FILIAL' : u === 'matriz' ? 'MATRIZ' : 'M+F';
      var lb = a.querySelector('.lb'); if (lb) lb.appendChild(s);
    });
  }

  var pend = false;
  new MutationObserver(function () { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; scan(); loadNotes(); }); })
    .observe(document.documentElement, { childList: true, subtree: true });
  function init() { scan(); loadNotes(); navChips(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  return { refresh: refresh, render: render };
})();

/* ===== Topologia por fases (o que entra, sai, muda de lugar e fica redundante) + Floresta, árvore, domínio e DNS =====
 * Dados: window.JDATA.fases (gerado no build por common/fases_data.py). O estado de cada fase é declarado; o delta é calculado aqui.
 * © 2026 Prof. Daniel Santos · Grupo Iconne · CC BY-NC-SA 4.0                                                                    */
var JFASES = (function () {
  var J = window.JDATA || {}, D = J.fases; if (!D) return {};
  var W = J.course === 'w';
  function R(t) { return window.LABAPI && window.LABAPI.repl ? window.LABAPI.repl(t) : t; }
  function e(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function md(s) { return e(R(s)).replace(/`([^`]+)`/g, '<code>$1</code>'); }
  var KIND = {}, UNIT = {}; D.nodes.forEach(function (n) { KIND[n[0]] = n[1]; UNIT[n[0]] = n[2]; });
  var NAME = { SRV1: '{{SRV1}}', SRV2: '{{SRV2}}', SRV3: '{{SRV3}}', CLI1: '{{CLI1}}', CLI2: '{{CLI2}}', RTR: 'roteador', SRVF: '{{SRVF}}', CLIF: '{{CLIF}}' };
  function nm(id) { return R(NAME[id] || id); }
  var CAPH = {}; Object.keys(J.lessons || {}).forEach(function (h) { CAPH[J.lessons[h].k] = h; });

  /* 'dhcp:fo' → {k:'dhcp', t:'fo'} */
  function parse(st) {
    var m = {};
    Object.keys(st).forEach(function (n) { m[n] = {}; st[n].forEach(function (s) { var p = s.split(':'); m[n][p[0]] = p[1] || ''; }); });
    return m;
  }
  var NORED = ['rdp', 'bkp'];
  function lbl(k, t) { var b = D.svc[k] || k; if (t) b = b.replace(/\s*\([^)]*\)\s*$/, ''); return b + (t ? ' · ' + R(D.tags[t] || t) : ''); }

  /* delta entre duas fases: nós e serviços */
  function delta(i) {
    var cur = parse(D.fases[i].st), prev = i ? parse(D.fases[i - 1].st) : {};
    var r = { nin: [], nout: [], ev: [], chip: {}, red: [] };
    Object.keys(cur).forEach(function (n) { if (!prev[n]) r.nin.push(n); });
    Object.keys(prev).forEach(function (n) { if (!cur[n]) r.nout.push(n); });
    var keys = {};
    [cur, prev].forEach(function (m) { Object.keys(m).forEach(function (n) { Object.keys(m[n]).forEach(function (k) { keys[k] = 1; }); }); });
    function hosts(m, k) { return Object.keys(m).filter(function (n) { return k in m[n]; }); }
    Object.keys(keys).forEach(function (k) {
      var a = hosts(prev, k), b = hosts(cur, k);
      var add = b.filter(function (n) { return a.indexOf(n) < 0; }), rem = a.filter(function (n) { return b.indexOf(n) < 0; });
      var chg = b.filter(function (n) { return a.indexOf(n) >= 0 && prev[n][k] !== cur[n][k]; });
      var srvB = b.filter(function (n) { return KIND[n] === 'srv' && UNIT[n] === 'matriz'; }), srvF = b.filter(function (n) { return KIND[n] === 'srv' && UNIT[n] === 'filial'; });
      if (NORED.indexOf(k) < 0) { if (srvB.length > 1) r.red.push(k + '@matriz'); if (srvF.length > 1) r.red.push(k + '@filial'); }
      function mark(n, s, x) { (r.chip[n] = r.chip[n] || {})[k] = { s: s, x: x || '' }; }
      add.forEach(function (n) { mark(n, rem.length ? 'mvin' : 'new', rem.map(nm).join(', ')); });
      rem.forEach(function (n) { mark(n, add.length ? 'mvout' : 'del', add.map(nm).join(', ')); });
      chg.forEach(function (n) { mark(n, 'chg', D.tags[prev[n][k]] ? R(D.tags[prev[n][k]]) : 'normal'); });
      /* eventos legíveis (servidor que entra/sai leva os seus serviços: só conta como evento quando o serviço é novo/some da empresa) */
      var addX = add.filter(function (n) { return r.nin.indexOf(n) < 0 || !a.length; });
      var remX = rem.filter(function (n) { return r.nout.indexOf(n) < 0 || !b.length; });
      if (add.length && rem.length) r.ev.push({ t: 'mv', k: k, from: rem, to: add });
      else {
        if (addX.length && k !== 'cli') r.ev.push({ t: a.length ? 'more' : 'new', k: k, on: addX });
        if (remX.length) r.ev.push({ t: b.length ? 'less' : 'gone', k: k, on: remX });
      }
      chg.forEach(function (n) { r.ev.push({ t: 'chg', k: k, on: [n], to: cur[n][k] }); });
    });
    r.cur = cur; r.prev = prev;
    return r;
  }
  function stats(i) {
    var st = D.fases[i].st, s = { srv: 0, cli: 0, rtr: 0, svc: {}, inst: 0, un: {} };
    Object.keys(st).forEach(function (n) {
      s[KIND[n]]++;
      if (KIND[n] === 'srv') st[n].forEach(function (x) { var k = x.split(':')[0]; if (k === 'rdp') return; s.svc[k] = (s.svc[k] || 0) + 1; s.inst++; var u = k + '@' + UNIT[n]; s.un[u] = (s.un[u] || 0) + 1; });
    });
    s.dist = Object.keys(s.svc).length;
    s.rc = {}; Object.keys(s.un).forEach(function (u) { var k = u.split('@')[0]; if (NORED.indexOf(k) < 0 && s.un[u] > 1) s.rc[k] = Math.max(s.rc[k] || 0, s.un[u]); });
    s.red = Object.keys(s.rc);
    return s;
  }

  /* ---------- desenho de uma fase ---------- */
  var COLX = { SRV1: 16, SRV2: 222, SRV3: 428, CLI1: 16, CLI2: 222, RTR: 650, SRVF: 760, CLIF: 760 }, CW = 196, CH = 22;
  function card(n, d, life) {
    var cur = d.cur[n], prev = d.prev[n], ch = d.chip[n] || {};
    var keys = []; if (cur) Object.keys(cur).forEach(function (k) { keys.push(k); });
    if (prev) Object.keys(prev).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
    return { keys: keys, h: life === 'ghost' ? 44 : 36 + keys.length * CH + 6, cur: cur, prev: prev, ch: ch };
  }
  function svg(i) {
    var d = delta(i), all = {};
    D.nodes.forEach(function (x) {
      var n = x[0], life = d.nin.indexOf(n) >= 0 ? 'in' : d.nout.indexOf(n) >= 0 ? 'out' : d.cur[n] ? 'on' : 'ghost';
      all[n] = { life: life, c: card(n, d, life) };
    });
    function wasOrWill(n) { for (var j = 0; j < D.fases.length; j++) if (D.fases[j].st[n]) return j < i ? 'desligado' : 'chega na ' + D.fases[j].id; return ''; }
    var srvH = Math.max(all.SRV1.c.h, all.SRV2.c.h, all.SRV3.c.h, all.SRVF.c.h), y0 = 58, yc = y0 + srvH + 54;
    var cliH = Math.max(all.CLI1.c.h, all.CLI2.c.h, all.CLIF.c.h), H = yc + cliH + 18;
    var o = '<svg class="jsvg jfsvg" viewBox="0 0 968 ' + H + '" role="img" aria-label="' + e(R('Topologia da fase ' + D.fases[i].id + ': ' + D.fases[i].nome)) + '">';
    o += '<rect class="jun m" x="6" y="8" width="630" height="' + (H - 14) + '" rx="14"/><text class="jbt" x="18" y="28">🏢 MATRIZ · ' + e(R('{{LAN}}')) + '</text>';
    var fOn = !!(d.cur.SRVF || d.prev.SRVF);
    o += '<rect class="jun f' + (fOn ? '' : ' fut') + '" x="750" y="8" width="212" height="' + (H - 14) + '" rx="14"/><text class="jbt" x="762" y="28">🏬 FILIAL</text>';
    o += '<line class="jsw" x1="16" y1="' + (yc - 26) + '" x2="620" y2="' + (yc - 26) + '"/><text class="jsm" x="318" y="' + (yc - 32) + '" text-anchor="middle">switch da rede interna</text>';
    ['SRV1', 'SRV2', 'SRV3'].forEach(function (n) { if (all[n].life !== 'ghost') o += '<line class="jl" x1="' + (COLX[n] + CW / 2) + '" y1="' + (y0 + all[n].c.h) + '" x2="' + (COLX[n] + CW / 2) + '" y2="' + (yc - 26) + '"/>'; });
    ['CLI1', 'CLI2'].forEach(function (n) { if (all[n].life !== 'ghost') o += '<line class="jl" x1="' + (COLX[n] + CW / 2) + '" y1="' + (yc - 26) + '" x2="' + (COLX[n] + CW / 2) + '" y2="' + yc + '"/>'; });
    function node(n, y) {
      var a = all[n], c = a.c, x = COLX[n], w = n === 'RTR' ? 92 : CW;
      if (a.life === 'ghost') {
        var g = wasOrWill(n);
        return '<g class="jfn ghost"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="44" rx="9"/><text class="n" x="' + (x + w / 2) + '" y="' + (y + 19) + '" text-anchor="middle">' + e(nm(n)) + '</text><text class="s" x="' + (x + w / 2) + '" y="' + (y + 35) + '" text-anchor="middle">' + e(g || 'fora desta fase') + '</text></g>';
      }
      if (n === 'RTR') return '<g class="jfn ' + a.life + '"><title>' + e(lbl('rtr', '')) + '</title><rect x="' + x + '" y="' + y + '" width="' + w + '" height="48" rx="10"/><text class="n" x="' + (x + w / 2) + '" y="' + (y + 20) + '" text-anchor="middle">⇄ roteador</text>' +
        (a.life === 'in' ? '<g class="bdg in"><rect x="' + (x + w / 2 - 25) + '" y="' + (y + 26) + '" width="50" height="16" rx="8"/><text x="' + (x + w / 2) + '" y="' + (y + 38) + '" text-anchor="middle">ENTRA</text></g>' : '<text class="s" x="' + (x + w / 2) + '" y="' + (y + 38) + '" text-anchor="middle">matriz ⇄ filial</text>') + '</g>';
      var s = '<g class="jfn ' + a.life + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + c.h + '" rx="10"/>';
      s += '<text class="n" x="' + (x + 10) + '" y="' + (y + 21) + '">' + (KIND[n] === 'srv' ? '🖥 ' : KIND[n] === 'cli' ? '💻 ' : '') + e(nm(n)) + '</text>';
      if (a.life === 'in') s += '<g class="bdg in"><rect x="' + (x + w - 58) + '" y="' + (y + 7) + '" width="50" height="18" rx="9"/><text x="' + (x + w - 33) + '" y="' + (y + 20) + '" text-anchor="middle">ENTRA</text></g>';
      if (a.life === 'out') s += '<g class="bdg out"><rect x="' + (x + w - 46) + '" y="' + (y + 7) + '" width="38" height="18" rx="9"/><text x="' + (x + w - 27) + '" y="' + (y + 20) + '" text-anchor="middle">SAI</text></g>';
      c.keys.forEach(function (k, j) {
        var m = c.ch[k], st = a.life === 'out' ? 'del' : m ? m.s : 'keep', t = (c.cur && k in c.cur) ? c.cur[k] : (c.prev ? c.prev[k] : '');
        var red = d.red.indexOf(k + '@' + UNIT[n]) >= 0 && st !== 'del' && st !== 'mvout' && KIND[n] === 'srv';
        var yy = y + 32 + j * CH, mk = { 'new': '+', mvin: '↘', mvout: '↗', del: '−', chg: '✎', keep: '' }[st];
        var tip = { 'new': 'novo aqui', mvin: 'veio de ' + (m && m.x), mvout: 'foi para ' + (m && m.x), del: 'sai', chg: 'mudou (antes: ' + (m && m.x) + ')', keep: 'continua' }[st];
        s += '<g class="chip ' + st + (red ? ' red' : '') + '"><title>' + e(lbl(k, t) + ' — ' + tip + (red ? ' · redundante' : '')) + '</title><rect x="' + (x + 6) + '" y="' + yy + '" width="' + (w - 12) + '" height="' + (CH - 3) + '" rx="6"/>' +
          '<text x="' + (x + 12) + '" y="' + (yy + 14) + '">' + (mk ? mk + ' ' : '') + e(lbl(k, t)) + '</text>' + (red ? '<text class="rd" x="' + (x + w - 12) + '" y="' + (yy + 14) + '" text-anchor="end">⇄</text>' : '') + '</g>';
      });
      return s + '</g>';
    }
    o += node('SRV1', y0) + node('SRV2', y0) + node('SRV3', y0) + node('CLI1', yc) + node('CLI2', yc);
    var rOn = all.RTR.life !== 'ghost';
    o += '<line class="jl' + (rOn ? '' : ' future') + '" x1="620" y1="' + (yc - 26) + '" x2="650" y2="' + (yc - 26) + '"/><line class="jl' + (rOn ? '' : ' future') + '" x1="742" y1="' + (yc - 26) + '" x2="856" y2="' + (yc - 26) + '"/>';
    o += node('RTR', yc - 48) + node('SRVF', y0) + node('CLIF', yc);
    if (all.SRVF.life !== 'ghost') o += '<line class="jl" x1="856" y1="' + (y0 + all.SRVF.c.h) + '" x2="856" y2="' + yc + '"/>';
    return o + '</svg>';
  }

  function evText(v) {
    var L = lbl(v.k, ''), on = (v.on || []).map(nm).join(' e ');
    if (v.t === 'mv') return '<li class="mv">↗ <b>' + e(L) + '</b> muda de casa: ' + e(v.from.map(nm).join(', ')) + ' → ' + e(v.to.map(nm).join(' + ')) + (v.to.length > 1 ? ' <span class="jfx">(agora redundante)</span>' : '') + '</li>';
    if (v.t === 'new') return '<li class="new">+ <b>' + e(L) + '</b> passa a existir na empresa (' + e(on) + ')</li>';
    if (v.t === 'more') return '<li class="new">+ <b>' + e(L) + '</b> ganha mais uma cópia em ' + e(on) + '</li>';
    if (v.t === 'gone') return '<li class="del">− <b>' + e(L) + '</b> deixa de existir (' + e(on) + ')</li>';
    if (v.t === 'less') return '<li class="del">− <b>' + e(L) + '</b> sai de ' + e(on) + ' (continua nos outros)</li>';
    if (v.t === 'chg') return '<li class="chg">✎ <b>' + e(L) + '</b> em ' + e(on) + ' passa a ' + e(R(D.tags[v.to] || 'normal')) + '</li>';
    return '';
  }
  function detail(i) {
    var f = D.fases[i], d = delta(i), s = stats(i), p = i ? stats(i - 1) : { srv: 0, cli: 0, rtr: 0, dist: 0, inst: 0 };
    function dv(a, b) { var x = a - b; return x ? '<span class="' + (x > 0 ? 'up' : 'dn') + '">' + (x > 0 ? '+' : '') + x + '</span>' : '<span class="eq">=</span>'; }
    var links = f.caps.map(function (k) { var h = CAPH[k]; return h ? '<a href="#' + h + '">' + e(R(J.lessons[h].label)) + '</a>' : ''; }).filter(Boolean).join(' · ');
    var nodesTx = d.nin.map(function (n) { return '<li class="new">🟢 <b>' + e(nm(n)) + '</b> entra' + (d.cur[n] ? ' com ' + Object.keys(d.cur[n]).filter(function (k) { return k !== 'rdp'; }).map(function (k) { return e(lbl(k, d.cur[n][k]).replace(/^\S+\s/, '')); }).join(', ') : '') + '</li>'; })
      .concat(d.nout.map(function (n) { return '<li class="del">🔴 <b>' + e(nm(n)) + '</b> sai da rede</li>'; })).join('');
    var evs = d.ev.map(evText).join('');
    var body = nodesTx + evs;
    return '<div class="jfd"><div class="jfh"><span class="jfid">' + f.id + '</span><span class="jwhen">' + md(f.quando) + '</span><b>' + md(f.nome) + '</b>' + (links ? '<span class="jfl">' + links + '</span>' : '') + '</div>' +
      '<p class="jfo">' + md(f.obj) + '</p>' +
      '<div class="jfk"><span>🖥 servidores <b>' + s.srv + '</b> ' + dv(s.srv, p.srv) + '</span><span>💻 estações <b>' + s.cli + '</b> ' + dv(s.cli, p.cli) + '</span><span>⇄ roteador <b>' + s.rtr + '</b></span>' +
      '<span>⚙️ serviços distintos <b>' + s.dist + '</b> ' + dv(s.dist, p.dist) + '</span><span>📦 instâncias <b>' + s.inst + '</b> ' + dv(s.inst, p.inst) + '</span>' +
      '<span class="jfr">⇄ redundantes (2+ servidores na mesma unidade): ' + (s.red.length ? s.red.map(function (k) { return '<b>' + e(lbl(k, '').replace(/^\S+\s/, '')) + '</b> ×' + s.rc[k]; }).join(', ') : '<i>nenhum — um servidor só segura tudo</i>') + '</span></div>' +
      '<div class="jfsv">' + svg(i) + '</div>' +
      '<div class="grid g2 jfg"><div><h4>O que muda nesta fase</h4><ul class="jfe">' + (body || '<li class="eq">Nenhum servidor ou serviço entra ou sai.</li>') + '</ul></div>' +
      '<div><h4>Sem mudar a topologia</h4><ul class="jfe nt">' + (f.notas.length ? f.notas.map(function (x) { return '<li>' + md(x) + '</li>'; }).join('') : '<li class="eq">—</li>') + '</ul></div></div></div>';
  }
  function table(cur) {
    var max = 1; D.fases.forEach(function (f, i) { max = Math.max(max, stats(i).inst); });
    return '<div class="tw"><table class="tbl jft"><thead><tr><th>Fase</th><th>Quando</th><th>🖥</th><th>💻</th><th>Serviços · instâncias</th><th>Entra</th><th>Sai</th><th>Muda de casa</th></tr></thead><tbody>' +
      D.fases.map(function (f, i) {
        var s = stats(i), d = delta(i);
        var inn = d.nin.map(nm).concat(d.ev.filter(function (v) { return v.t === 'new'; }).map(function (v) { return lbl(v.k, '').replace(/^\S+\s/, ''); }));
        var out = d.nout.map(nm).concat(d.ev.filter(function (v) { return v.t === 'gone' || v.t === 'less'; }).filter(function (v) { return d.nout.indexOf(v.on[0]) < 0; }).map(function (v) { return lbl(v.k, '').replace(/^\S+\s/, ''); }));
        var mv = d.ev.filter(function (v) { return v.t === 'mv'; }).map(function (v) { return lbl(v.k, '').replace(/^\S+\s/, ''); });
        return '<tr data-fi="' + i + '"' + (i === cur ? ' class="on"' : '') + '><td><b>' + f.id + '</b> ' + md(f.nome) + '</td><td class="mut">' + md(f.quando) + '</td><td>' + s.srv + '</td><td>' + s.cli + '</td>' +
          '<td><span class="jfbar"><i style="width:' + Math.round(s.inst / max * 100) + '%"></i></span> ' + s.dist + ' · ' + s.inst + '</td>' +
          '<td class="up">' + (inn.length ? e(inn.join(', ')) : '—') + '</td><td class="dn">' + (out.length ? e(out.join(', ')) : '—') + '</td><td class="mv">' + (mv.length ? e(mv.join(', ')) : '—') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function legend() {
    return '<div class="jleg jfleg"><span><i class="k in"></i> servidor que entra</span><span><i class="k out"></i> servidor que sai</span><span><i class="k ghost"></i> ainda não existe / já saiu</span>' +
      '<span><b class="cn">+</b> serviço novo</span><span><b class="cm">↘ ↗</b> muda de casa</span><span><b class="cd">−</b> sai</span><span><b class="cc">✎</b> muda o modo</span><span><b class="cr">⇄</b> redundante (2+ servidores)</span></div>';
  }
  function render(el) {
    var i = +(el.getAttribute('data-i') || 0), all = el.getAttribute('data-all') === '1';
    var opts = D.fases.map(function (f, j) { return '<option value="' + j + '"' + (j === i ? ' selected' : '') + '>' + f.id + ' · ' + e(R(f.quando)) + ' — ' + e(R(f.nome)) + '</option>'; }).join('');
    var bar = '<div class="jselbar jfbar2"><span class="jfnav"><button class="mbtn" data-fstep="-1"' + (i ? '' : ' disabled') + '>◀ fase anterior</button><select class="fxsel">' + opts + '</select><button class="mbtn" data-fstep="1"' + (i < D.fases.length - 1 ? '' : ' disabled') + '>próxima fase ▶</button></span>' +
      '<label class="fxchk"><input type="checkbox" data-fa' + (all ? ' checked' : '') + '> mostrar todas as fases em sequência</label></div>';
    var body = all ? D.fases.map(function (f, j) { return detail(j); }).join('') : detail(i);
    el.innerHTML = '<h3>📊 Resumo: quantos servidores e serviços em cada fase</h3><p class="mut small">Clique numa linha para ver a fase. “Instâncias” conta cada serviço em cada servidor (sem o acesso remoto): é o número que cresce quando você cria redundância.</p>' +
      table(i) + '<h3>🧱 A fase em detalhe</h3>' + bar + legend() + body;
    el.setAttribute('data-done', '1');
  }
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('.jfases'); if (!el) return;
    var b = ev.target.closest('[data-fstep]'), tr = ev.target.closest('tr[data-fi]');
    var i = +(el.getAttribute('data-i') || 0);
    if (b) { el.setAttribute('data-i', Math.max(0, Math.min(D.fases.length - 1, i + +b.getAttribute('data-fstep')))); el.setAttribute('data-all', '0'); render(el); }
    else if (tr) { el.setAttribute('data-i', tr.getAttribute('data-fi')); el.setAttribute('data-all', '0'); render(el); var t = el.querySelector('.jfd'); if (t) t.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  });
  document.addEventListener('change', function (ev) {
    var el = ev.target.closest && ev.target.closest('.jfases'); if (!el) return;
    if (ev.target.matches('select')) { el.setAttribute('data-i', ev.target.value); render(el); }
    if (ev.target.matches('[data-fa]')) { el.setAttribute('data-all', ev.target.checked ? '1' : '0'); render(el); }
  });

  /* ---------- Floresta, árvore, domínio e a hierarquia DNS ---------- */
  function forest(el) {
    var foc = el.getAttribute('data-focus') || 'raiz', fil = foc === 'filial';
    var dom = R('{{DOM}}'), parts = dom.split('.'), tld = parts[parts.length - 1], fdom = R('{{FDOM}}');
    var o = '<svg class="jsvg jfo2" viewBox="0 0 980 560" role="img" aria-label="Floresta, árvores e domínios do Active Directory ao lado da hierarquia de nomes do DNS">';
    o += '<defs><marker id="jfa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="ah"/></marker></defs>';
    /* --- DNS --- */
    o += '<text class="jh" x="14" y="24">🧭 DNS — a árvore de nomes</text><text class="jsm" x="14" y="40">lê-se da direita (raiz) para a esquerda: ' + e(R('{{SRV1}}')) + ' . ' + e(parts.join(' . ')) + ' . (raiz)</text>';
    function dn(x, y, w, t, s, cls) { return '<g class="dn ' + (cls || '') + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="40" rx="9"/><text class="n" x="' + (x + w / 2) + '" y="' + (y + 17) + '" text-anchor="middle">' + e(t) + '</text><text class="s" x="' + (x + w / 2) + '" y="' + (y + 32) + '" text-anchor="middle">' + e(s) + '</text></g>'; }
    function ln(x1, y1, x2, y2, cls) { return '<line class="jl ' + (cls || '') + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>'; }
    o += dn(150, 56, 110, '.', 'raiz da internet');
    o += ln(205, 96, 80, 124, 'dim') + ln(205, 96, 205, 124) + ln(205, 96, 330, 124, 'dim');
    o += dn(22, 124, 110, 'com.', 'TLD real', 'dim') + dn(150, 124, 110, tld + '.', 'TLD inventado (lab)', 'warn') + dn(278, 124, 110, 'br.', 'TLD real', 'dim');
    o += ln(205, 164, 205, 196);
    o += dn(110, 196, 190, dom, 'zona = domínio raiz da floresta', 'a' + (fil ? '' : ' hl'));
    o += ln(205, 236, 70, 276) + ln(205, 236, 205, 276) + ln(205, 236, 345, 276, W ? 'b' : 'no');
    o += dn(6, 276, 128, '_msdcs.' + parts[0] + '…', 'zona da floresta: acha os DCs', 'a');
    o += dn(142, 276, 128, R('{{SRV1}}'), 'registro A (host)', 'a');
    o += dn(278, 276, 128, W ? fdom.split('.')[0] + '.' + parts[0] + '…' : 'filial.…', W ? 'zona delegada = domínio filho' : 'não existe no Samba', W ? 'b' + (fil ? ' hl' : '') : 'no');
    o += ln(70, 316, 70, 346) + dn(6, 346, 128, '_ldap._tcp.dc', 'registro SRV', 'a');
    if (W) o += ln(342, 316, 342, 346) + dn(278, 346, 128, R('{{SRVF}}'), 'registro A na zona filha', 'b');
    o += '<text class="jsm" x="14" y="414">FQDN = nome completo até a raiz: <tspan class="b0">' + e(R('{{SRV1}}') + '.' + dom) + '</tspan></text>';
    o += '<text class="jsm" x="14" y="432">Empresa real: use um subdomínio de um domínio registrado</text><text class="jsm" x="14" y="448">(ex.: ad.empresa.com.br), nunca um TLD inventado.</text>';
    /* --- AD --- */
    o += '<text class="jh" x="430" y="24">🌲 Active Directory — a estrutura lógica</text>';
    o += '<rect class="fz" x="430" y="36" width="540" height="420" rx="18"/><text class="fzt" x="446" y="58">🌲 FLORESTA ' + e(dom) + '</text>';
    o += '<text class="jsm" x="446" y="74">limite de segurança · um só esquema · uma só configuração · Catálogo Global · Enterprise Admins</text>';
    o += '<rect class="tz" x="446" y="86" width="310" height="358" rx="14"/><text class="tzt" x="458" y="104">Árvore 1 · nomes contíguos: …' + e(dom) + '</text>';
    function tri(cx, top, w, h, cls, t1, t2) {
      return '<g class="tri ' + cls + '"><path d="M' + cx + ',' + top + 'L' + (cx + w / 2) + ',' + (top + h) + 'L' + (cx - w / 2) + ',' + (top + h) + 'z"/><text class="n" x="' + cx + '" y="' + (top + h - 26) + '" text-anchor="middle">' + e(t1) + '</text><text class="s" x="' + cx + '" y="' + (top + h - 10) + '" text-anchor="middle">' + e(t2) + '</text></g>';
    }
    o += tri(600, 112, 270, 168, 'a' + (fil ? '' : ' hl'), dom, 'domínio raiz da floresta (L1)');
    /* OUs dentro do domínio raiz */
    o += '<g class="ou"><rect x="556" y="160" width="88" height="20" rx="5"/><text x="600" y="174" text-anchor="middle">📁 Empresa</text>' +
      '<rect x="506" y="192" width="58" height="18" rx="5"/><text x="535" y="205" text-anchor="middle">Usuarios</text><rect x="571" y="192" width="58" height="18" rx="5"/><text x="600" y="205" text-anchor="middle">Grupos</text><rect x="636" y="192" width="64" height="18" rx="5"/><text x="668" y="205" text-anchor="middle">Computad.</text>' +
      (W ? '' : '<rect x="636" y="216" width="64" height="18" rx="5" class="' + (fil ? 'hl' : '') + '"/><text x="668" y="229" text-anchor="middle">Filial</text>') +
      '<line x1="600" y1="180" x2="535" y2="192"/><line x1="600" y1="180" x2="600" y2="192"/><line x1="600" y1="180" x2="668" y2="192"/>' + (W ? '' : '<line x1="668" y1="210" x2="668" y2="216"/>') + '</g>';
    if (W) {
      o += tri(600, 300, 220, 132, 'b' + (fil ? ' hl' : ''), fdom, 'domínio filho (L15)');
      o += '<line class="tr" x1="600" y1="282" x2="600" y2="300" marker-start="url(#jfa)" marker-end="url(#jfa)"/>';
      o += '<text class="trt" x="592" y="290" text-anchor="end">confiança pai ⇄ filho</text><text class="jsm" x="592" y="302" text-anchor="end">automática · 2 vias · transitiva</text>';
    } else {
      o += '<g class="sites"><rect x="470" y="300" width="128" height="58" rx="10" class="sm"/><text x="534" y="322" text-anchor="middle">📍 site Matriz</text><text class="s" x="534" y="340" text-anchor="middle">' + e(R('{{SRV2}}')) + ', ' + e(R('{{SRV3}}')) + '</text>' +
        '<rect x="610" y="300" width="128" height="58" rx="10" class="sf' + (fil ? ' hl' : '') + '"/><text x="674" y="322" text-anchor="middle">📍 site Filial</text><text class="s" x="674" y="340" text-anchor="middle">' + e(R('{{SRVF}}')) + ' (mesmo domínio)</text></g>';
      o += '<text class="jsm" x="600" y="382" text-anchor="middle">sites = onde as máquinas ficam (rede), não = domínio</text>';
      o += '<g class="tri no"><path d="M600,392L660,436L540,436z"/><text class="s" x="600" y="430" text-anchor="middle">✖ domínio filho</text></g>';
    }
    o += '<rect class="tz no" x="770" y="86" width="186" height="216" rx="14"/><text class="tzt" x="782" y="104">Árvore 2 (exemplo)</text>';
    o += tri(863, 112, 150, 100, 'c', 'rapida.example', 'nome fictício');
    o += W ? '<line class="tr" x1="690" y1="222" x2="812" y2="222" marker-start="url(#jfa)" marker-end="url(#jfa)"/><text class="trt" x="782" y="238">confiança de raiz de árvore</text>'
      : '<text class="trt no" x="782" y="238">✖ o Samba AD tem 1 domínio</text>';
    o += '<text class="jsm" x="782" y="256">se a Titã comprar a</text><text class="jsm" x="782" y="270">transportadora Rápida e</text><text class="jsm" x="782" y="284">mantiver o nome dela</text>';
    o += '<g class="ofz"><rect x="770" y="318" width="186" height="126" rx="14"/><text class="tzt" x="782" y="338">Outra floresta</text><text class="jsm" x="782" y="358">limite de segurança</text><text class="jsm" x="782" y="372">separado; só conversa por</text><text class="jsm" x="782" y="386">confiança de floresta,</text><text class="jsm" x="782" y="400">criada à mão e com DNS</text><text class="jsm" x="782" y="414">entre as duas (encaminhador</text><text class="jsm" x="782" y="428">condicional)</text></g>';
    /* ligações nome DNS ⇄ domínio */
    o += '<path class="lk a" d="M300,216 C380,216 380,200 470,200"/><text class="lkt a" x="384" y="194">mesmo nome</text>';
    if (W) o += '<path class="lk b" d="M406,296 C440,300 440,380 490,380"/>';
    o += '<text class="jsm" x="430" y="476">Domínio = limite de replicação e de administração (Domain Admins).</text>';
    o += '<text class="jsm" x="430" y="492">OU = pasta para organizar, delegar e ligar GPO — não é limite de segurança.</text>';
    o += '<text class="jsm" x="430" y="508">Cada domínio é uma zona DNS com o mesmo nome; os DCs se acham pelos SRV em _msdcs.</text>';
    o += '<text class="jsm b0" x="430" y="530">' + (W ? 'Na Titã: 1 floresta, 1 árvore, 2 domínios (o filho nasce na L15).' : 'Na Titã (Samba): 1 floresta, 1 árvore, 1 domínio; a filial é um site + uma OU (L15).') + '</text>';
    o += '<text class="jsm" x="14" y="530">Linha tracejada = possível, mas não usado na Titã.</text>';
    el.innerHTML = o + '</svg>';
    el.setAttribute('data-done', '1');
  }

  function scan() {
    Array.prototype.forEach.call(document.querySelectorAll('.jfases:not([data-done])'), render);
    Array.prototype.forEach.call(document.querySelectorAll('.jforest:not([data-done])'), forest);
  }
  function refresh() {
    Array.prototype.forEach.call(document.querySelectorAll('.jfases'), render);
    Array.prototype.forEach.call(document.querySelectorAll('.jforest'), forest);
  }
  var pend = false;
  new MutationObserver(function () { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; scan(); }); })
    .observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
  return { refresh: refresh, delta: delta, stats: stats };
})();

/* ===== Seletor de OU das fichas de GPO =====
 * Cada ficha (details.gpo[data-ou]) tem um <select>; ao trocar, a linha do alvo nos scripts da ficha muda:
 *   PowerShell: $Target = "OU=…,$D"   ·   Terminal: TARGET="OU=…,$DN"
 * A escolha fica salva no navegador. A barra do topo troca o padrão de todas as fichas de usuário/computador.
 * © 2026 Prof. Daniel Santos · Grupo Iconne · CC BY-NC-SA 4.0                                              */
var GPOOU = (function () {
  var LX = (typeof COURSE_OS !== 'undefined' && COURSE_OS === 'linux');
  var VAR = LX ? '$DN' : '$D', KEY = 'gpoou:' + (LX ? 'lx' : 'win') + ':';
  var OUS = [
    ['', '🏛️ Domínio inteiro'],
    ['OU=Empresa', '📁 Empresa (tudo da empresa)'],
    ['OU=Usuarios,OU=Empresa', '👤 Usuarios (todos)'],
    ['OU=Financeiro,OU=Usuarios,OU=Empresa', '   👤 Financeiro'],
    ['OU=RH,OU=Usuarios,OU=Empresa', '   👤 RH'],
    ['OU=Comercial,OU=Usuarios,OU=Empresa', '   👤 Comercial'],
    ['OU=Diretoria,OU=Usuarios,OU=Empresa', '   👤 Diretoria'],
    ['OU=Computadores,OU=Empresa', '💻 Computadores'],
    ['OU=Domain Controllers', '🏛️ Domain Controllers']
  ].concat(LX ? [['OU=Filial,OU=Empresa', '🏬 Filial (tudo)'], ['OU=Usuarios,OU=Filial,OU=Empresa', '   👤 Usuarios da filial'], ['OU=Computadores,OU=Filial,OU=Empresa', '   💻 Computadores da filial']] : []);
  function R(t) { return window.LABAPI && LABAPI.repl ? LABAPI.repl(t) : t; }
  function get(k) { try { return localStorage.getItem(KEY + k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(KEY + k, v); } catch (e) {} }
  function lit(p) { return '"' + (p ? p + ',' : '') + VAR + '"'; }
  function dn(p) { return R((p ? p + ',' : '') + '{{DN}}'); }
  function opts(sel, cur) {
    var has = OUS.some(function (o) { return o[0] === cur; });
    var list = has ? OUS : OUS.concat([[cur, '✏️ ' + cur]]);
    sel.innerHTML = list.map(function (o) { return '<option value="' + o[0].replace(/"/g, '&quot;') + '"' + (o[0] === cur ? ' selected' : '') + '>' + o[1].replace(/ /g, ' ') + '</option>'; }).join('') +
      '<option value="__outra">✏️ Outra OU… (digite)</option>';
  }
  /* troca o texto do alvo em todos os blocos de código da ficha (inclui o passo a passo) */
  function swap(card, from, to) {
    if (from === to) return;
    var a = lit(from), b = lit(to);
    var w = document.createTreeWalker(card, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) if (n.nodeValue.indexOf(a) >= 0 && n.parentNode.closest('pre, code')) list.push(n);
    list.forEach(function (t) { t.nodeValue = t.nodeValue.split(a).join(b); });
  }
  function apply(card, p, save) {
    var cur = card.getAttribute('data-cur'); if (cur === null) cur = card.getAttribute('data-ou');
    swap(card, cur, p);
    card.setAttribute('data-cur', p);
    var sel = card.querySelector('.gpoou select'); if (sel) opts(sel, p);
    var c = card.querySelector('.gpodn'); if (c) c.textContent = dn(p);
    if (save) put(card.getAttribute('data-gpo'), p);
  }
  function init(card) {
    card.setAttribute('data-ouinit', '1');
    var p = get(card.getAttribute('data-gpo'));
    if (p === null) { var g = get('scope:' + card.getAttribute('data-scope')); if (g !== null) p = g; }
    apply(card, p === null ? card.getAttribute('data-ou') : p, false);
  }
  function initBar(bar) {
    bar.setAttribute('data-ouinit', '1');
    Array.prototype.forEach.call(bar.querySelectorAll('select[data-gscope]'), function (s) {
      var sc = s.getAttribute('data-gscope'), v = get('scope:' + sc);
      opts(s, v === null ? (sc === 'usr' ? 'OU=Usuarios,OU=Empresa' : 'OU=Computadores,OU=Empresa') : v);
    });
  }
  function ask(sel, prev) {
    var v = window.prompt('Digite a OU sem o domínio (ex.: OU=Logistica,OU=Usuarios,OU=Empresa).\nO domínio ' + dn('') + ' é acrescentado sozinho.', prev || 'OU=');
    if (v === null) return null;
    v = v.trim().replace(/,+$/, '');
    if (/,?DC=/i.test(v)) v = v.replace(/,?DC=.*$/i, '');
    if (v && !/^(OU|CN)=/i.test(v)) { window.alert('A OU precisa começar com OU= (ou CN=).'); return null; }
    return v;
  }
  document.addEventListener('change', function (ev) {
    var s = ev.target;
    if (s.matches && s.matches('.gpoou select')) {
      var card = s.closest('details.gpo'), v = s.value;
      if (v === '__outra') { v = ask(s, card.getAttribute('data-cur')); if (v === null) { opts(s, card.getAttribute('data-cur')); return; } }
      apply(card, v, true);
    } else if (s.matches && s.matches('select[data-gscope]')) {
      var sc = s.getAttribute('data-gscope'), val = s.value;
      if (val === '__outra') { val = ask(s, ''); if (val === null) { initBar(s.closest('.gpobar')); return; } }
      put('scope:' + sc, val); opts(s, val);
      Array.prototype.forEach.call(document.querySelectorAll('details.gpo[data-ou][data-scope="' + sc + '"]'), function (c) { put(c.getAttribute('data-gpo'), val); apply(c, val, false); });
    }
  });
  function scan() {
    Array.prototype.forEach.call(document.querySelectorAll('details.gpo[data-ou]:not([data-ouinit])'), init);
    Array.prototype.forEach.call(document.querySelectorAll('.gpobar:not([data-ouinit])'), initBar);
  }
  var pend = false;
  new MutationObserver(function () { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; scan(); }); })
    .observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
  return { apply: apply };
})();

/* ux.js — menu lateral recolhível/fixável e abas da lição com trava pedagógica
   © 2026 Prof. Daniel Santos · Grupo Iconne · CC BY-NC-SA 4.0
   · Menu: cada grupo (Início, Fundação, Projeto de Migração…) recolhe/expande; o menu inteiro pode ser
     fixado (fica sempre ao lado) ou ocultado (vira gaveta aberta pelo ☰). Tudo fica salvo no navegador.
   · Abas da lição: todas visíveis (sem rolagem). As teóricas ficam livres; 🛠️ Implementação só abre depois
     de passar por todas as teóricas; ✅ Validação, 🧠 Fixação e 💻 No cliente só depois da Implementação. */
(function () {
  var KEY = (window.COURSE_KEY || 'lab');
  function get(k, d) { try { var v = localStorage.getItem(KEY + '.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(KEY + '.' + k, JSON.stringify(v)); } catch (e) { } }
  function q(s, r) { return (r || document).querySelector(s); }
  function qq(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function toast(m) {
    var t = q('#toast'); if (!t) return;
    t.textContent = m; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('on'); }, 3200);
  }

  /* ================= menu lateral ================= */
  var COL = get('navcol', {}), SIDE = get('side', 'pin');
  function applySide() {
    document.documentElement.classList.toggle('nav-hidden', SIDE === 'hide');
    var b = q('#sidePin'); if (b) { b.textContent = SIDE === 'hide' ? '📌 Fixar menu' : '⇤ Ocultar menu'; b.title = SIDE === 'hide' ? 'Deixar o menu sempre visível ao lado' : 'Esconder o menu; ele abre pelo ☰ quando precisar'; }
    if (SIDE === 'pin') { var s = q('#side'); if (s) s.classList.remove('open'); }
  }
  function groupItems(g) { return qq('#nav .ni').filter(function (a) { return a.getAttribute('data-g') === g; }); }
  function paintGroups() {
    qq('#nav .ng').forEach(function (h) {
      var g = h.getAttribute('data-g'), its = groupItems(g), closed = !!COL[g];
      h.classList.toggle('closed', closed);
      h.setAttribute('aria-expanded', String(!closed));
      its.forEach(function (a) { a.classList.toggle('gcol', closed); });
      var c = q('.ngc', h);
      if (c) c.textContent = its.filter(function (a) { return a.classList.contains('done'); }).length + '/' + its.length;
    });
  }
  function initNav() {
    var nav = q('#nav'); if (!nav || !q('.ng', nav)) return false;
    if (!q('.navtools')) {
      var bar = document.createElement('div'); bar.className = 'navtools';
      bar.innerHTML = '<button type="button" data-a="open" title="Expandir todos os grupos">⊞ Expandir</button><button type="button" data-a="close" title="Recolher todos os grupos (o da lição atual continua aberto)">⊟ Recolher</button><button type="button" id="sidePin"></button>';
      nav.parentNode.insertBefore(bar, nav);
      bar.addEventListener('click', function (ev) {
        var b = ev.target.closest('button'); if (!b) return;
        var a = b.getAttribute('data-a');
        if (a === 'open') { COL = {}; }
        if (a === 'close') { qq('#nav .ng').forEach(function (h) { COL[h.getAttribute('data-g')] = 1; }); openCurrent(true); }
        if (a) { put('navcol', COL); paintGroups(); return; }
        if (b.id === 'sidePin') { SIDE = SIDE === 'hide' ? 'pin' : 'hide'; put('side', SIDE); applySide(); }
      });
    }
    qq('#nav .ng').forEach(function (h) {
      if (h._ux) return; h._ux = 1;
      h.setAttribute('role', 'button'); h.setAttribute('tabindex', '0');
      h.innerHTML = '<span class="ngx">▾</span>' + h.innerHTML + '<span class="ngc"></span>';
      function tog() { var g = h.getAttribute('data-g'); if (COL[g]) delete COL[g]; else COL[g] = 1; put('navcol', COL); paintGroups(); }
      h.addEventListener('click', tog);
      h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } });
    });
    // gaveta (menu oculto): fecha ao escolher uma lição, ao clicar fora ou com Esc
    nav.addEventListener('click', function (ev) { if (ev.target.closest('.ni') && SIDE === 'hide') setTimeout(function () { q('#side').classList.remove('open'); }, 0); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var s = q('#side'); if (s) s.classList.remove('open'); } });
    document.addEventListener('click', function (e) {
      var s = q('#side'); if (!s || !s.classList.contains('open') || SIDE !== 'hide') return;
      if (!e.target.closest('#side') && !e.target.closest('#menuBtn')) s.classList.remove('open');
    });
    var nq = q('#navq');
    if (nq) nq.addEventListener('input', function () { nav.classList.toggle('searching', !!nq.value.trim()); });
    applySide(); paintGroups(); openCurrent(false);
    new MutationObserver(function () { openCurrent(false); paintGroups(); }).observe(nav, { attributes: true, subtree: true, attributeFilter: ['class'] });
    return true;
  }
  // o grupo da lição aberta nunca fica escondido
  function openCurrent(save) {
    var a = q('#nav .ni.on'); if (!a) return;
    var g = a.getAttribute('data-g');
    if (COL[g]) { delete COL[g]; if (save) put('navcol', COL); else put('navcol', COL); }
  }

  /* ================= abas da lição: trava pedagógica ================= */
  var SEEN = get('ltseen', {});
  var IMPL = /Implementa/i, POST = /Valida|Fixa|No cliente|Desafio/i;
  function kind(t) { return IMPL.test(t) ? 'impl' : POST.test(t) ? 'post' : 'teo'; }
  function titles(v) { return v._lt.secs.map(function (s) { return s.getAttribute('data-t') || ''; }); }
  // ?livre no endereço (professor/QA): sem trava
  var FREE = /[?&]livre\b/.test(location.search);
  function gated(v) { return !FREE && v._lt && titles(v).some(function (t) { return IMPL.test(t); }); }
  function shown(b) { return b && getComputedStyle(b).display !== 'none'; }
  function state(v) {
    var ts = titles(v), seen = SEEN[v.getAttribute('data-h')] || [], miss = [], impl = false;
    ts.forEach(function (t, i) {
      var k = kind(t);
      if (k === 'teo' && seen.indexOf(t) < 0 && shown(v._lt.btns[i])) miss.push(i);
      if (k === 'impl' && seen.indexOf(t) >= 0) impl = true;
    });
    return { miss: miss, impl: impl, ts: ts };
  }
  function lockOf(v, i) {
    if (!gated(v)) return '';
    var st = state(v), k = kind(st.ts[i]);
    if (k === 'impl' && st.miss.length) return 'teo';
    if (k === 'post' && (st.miss.length || !st.impl)) return st.miss.length ? 'teo' : 'impl';
    return '';
  }
  function paint(v) {
    if (!gated(v)) return;
    var st = state(v), lt = v._lt, seen = SEEN[v.getAttribute('data-h')] || [];
    lt.btns.forEach(function (b, i) {
      var l = lockOf(v, i), k = kind(st.ts[i]);
      b.classList.toggle('locked', !!l);
      b.classList.toggle('tseen', k === 'teo' && seen.indexOf(st.ts[i]) >= 0);
      b.setAttribute('aria-disabled', String(!!l));
      b.title = l === 'teo' ? 'Abre depois que você passar pelas abas de leitura (as que ainda não têm ✓)' : l === 'impl' ? 'Abre depois da 🛠️ Implementação' : '';
    });
    if (v._dual) { var b2 = v._dual.b2, l2 = lockOf(v, v._dual.i); b2.classList.toggle('locked', !!l2); b2.setAttribute('aria-disabled', String(!!l2)); b2.title = lt.btns[v._dual.i].title; }
    var nteo = st.ts.filter(function (t, i) { return kind(t) === 'teo' && shown(lt.btns[i]); }).length;
    var p = q('.ltprog', lt.bar);
    if (!p) { p = document.createElement('span'); p.className = 'ltprog'; lt.bar.appendChild(p); }
    p.textContent = st.miss.length ? '📖 ' + (nteo - st.miss.length) + '/' + nteo + ' lidas · 🔒 prática' : '🔓 prática liberada';
    p.classList.toggle('ok', !st.miss.length);
  }
  function mark(v) {
    if (!v || !v._lt || !gated(v)) return;
    var s = v._lt.secs[v._lt.cur]; if (!s) return;
    var h = v.getAttribute('data-h'), t = s.getAttribute('data-t') || '';
    var a = SEEN[h] || (SEEN[h] = []);
    if (a.indexOf(t) < 0) {
      if (lockOf(v, v._lt.cur)) return;   // aberta à força (link direto): não conta
      a.push(t); put('ltseen', SEEN);
    }
    paint(v);
  }
  function why(v, l) {
    var st = state(v);
    if (l === 'teo') {
      st.miss.forEach(function (i) { var b = v._lt.btns[i]; b.classList.remove('need'); void b.offsetWidth; b.classList.add('need'); });
      return '🔒 Antes de praticar, passe pelas abas de leitura: ' + st.miss.map(function (i) { return st.ts[i]; }).join(' · ');
    }
    return '🔒 Primeiro faça a 🛠️ Implementação; depois vêm a validação e a fixação.';
  }
  function targetIndex(b, v) {
    var lt = v._lt, i = lt.btns.indexOf(b);
    if (i >= 0) return i;
    if (v._dual && b === v._dual.b2) return v._dual.i;
    var sec = b.closest('section.lt');
    if (sec && b.closest('.ltnext')) {
      var k = lt.secs.indexOf(sec) + 1;
      while (k < lt.secs.length - 1 && !shown(lt.btns[k])) k++;
      return k;
    }
    if (sec && b.closest('[data-jgo]')) return lt.secs.indexOf(sec) + 1;
    return -1;
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.ltabs button, .ltnext .btn, [data-jgo]');
    if (!b) return;
    var v = b.closest('article.view'); if (!v || !v._lt || !gated(v)) return;
    var i = targetIndex(b, v); if (i < 0) return;
    var l = lockOf(v, i);
    if (!l) { setTimeout(function () { mark(v); }, 0); return; }
    // Alt+clique: o professor libera a lição inteira (demonstração em aula)
    if (ev.altKey) {
      var h = v.getAttribute('data-h'); SEEN[h] = titles(v).slice(); put('ltseen', SEEN); paint(v);
      toast('🧑‍🏫 Lição liberada (Alt+clique do professor)'); return;
    }
    ev.preventDefault(); ev.stopImmediatePropagation();
    toast(why(v, l));
  }, true);

  function initLessons() {
    qq('article.view').forEach(function (v) { if (v._lt && gated(v)) paint(v); });
    var act = q('article.view.on'); if (act) mark(act);
  }
  var obs = new MutationObserver(function (ms) {
    var touched = false;
    ms.forEach(function (m) { if (m.target.matches && m.target.matches('article.view, section.lt')) touched = true; });
    if (touched) { var v = q('article.view.on'); if (v) mark(v); }
  });

  function boot() {
    var tries = 0;
    (function go() {
      var ok = initNav();
      if (!ok && tries++ < 40) return setTimeout(go, 100);
      initLessons();
      obs.observe(document.getElementById('views') || document.body, { attributes: true, subtree: true, attributeFilter: ['class'] });
    })();
    // ao trocar a distribuição (Ubuntu/Rocky) as abas visíveis mudam: repinta
    new MutationObserver(function () { setTimeout(initLessons, 0); }).observe(document.documentElement, { attributes: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
})();
