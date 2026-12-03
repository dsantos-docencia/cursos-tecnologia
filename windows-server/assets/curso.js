
(function () {
'use strict';
/* ================= utilidades ================= */
var LS = {
  get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* armazenamento indisponível */ } }
};
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function slug(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
function norm(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
function cap(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
function toast(msg) { var t = $('#toast'); if (!t) return; t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('on'); }, 1700); }

/* ================= estado do laboratório ================= */
var DEF = { b: 31, n: 'daniel', s: 'santos', tu: 'n', bk: '20:30' };
var TURNOS = { m: ['Manhã', '10:30'], t: ['Tarde', '15:30'], n: ['Noite', '20:30'] };
function okTime(v, d) { v = String(v || '').trim(); return /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : d; }
function okTurno(v) { return TURNOS[v] ? v : 'n'; }

function calc(lab) {
  var b = parseInt(lab.b, 10); if (!(b >= 1 && b <= 31)) b = 31;
  var n = slug(lab.n) || 'aluno', s = slug(lab.s) || 'sobrenome';
  var net = '192.168.' + b, h = n.slice(0, 9), XX = String(b).padStart(2, '0');
  return {
    X: String(b), XX: XX, NET: net, REDE: net + '.0/24', MASK: '255.255.255.0', BC: net + '.255', GW: net + '.1',
    IP1: net + '.2', IP2: net + '.3', IP3: net + '.4', PRT: net + '.5', APIP: net + '.6', SWIP: net + '.7',
    D1: net + '.11', D2: net + '.254',
    NOME: n, SOBRENOME: s, NOMEC: cap(n) + ' ' + cap(s), DOM: n + '.' + s, DN: 'DC=' + n + ',DC=' + s,
    NB: (n + s).toUpperCase().slice(0, 15), H: h,
    SRV1: 'srv01-' + h, SRV2: 'srv02-' + h, SRV3: 'srv03-' + h, CLI1: 'fin01-' + h, CLI2: 'rh01-' + h,
    DIR1: 'dir01-' + h, COM1: 'com01-' + h, TI1: 'ti01-' + h, PRTN: 'prt01-' + h, APN: 'ap01-' + h, SWN: 'sw01-' + h,
    LAN: 'LAN-B' + XX, REV: b + '.168.192.in-addr.arpa',
    // acesso remoto: nome da VM = Rede NAT = regra · porta do PC (127.0.0.1) → {{GIP}}:{{GPORT}}
    VS1: 'SRV01', VS2: 'SRV02', VC1: 'FIN01', VC2: 'RH01',
    PSRV1: '20000', PSRV2: '20001', PCLI2: '20002', PCLI1: '20003', GPORT: '30000', GIP: '10.0.2.15',
    PWDEF: 'Mudar@2026',
    // L11 (srv03), L12 (DFS) e L15 (filial): 3º servidor da matriz e filial (rede própria, roteador, servidor único)
    VS3: 'SRV03', PSRV3: '20004', PBOOT3: '20012', NATNET3: 'Acesso Remoto SRV03', P3: '20004', NATIP3: '10.0.2.15',
    SRVF: 'srvfil01-' + h.slice(0, 6), VSF: 'SRVFIL01', PSRVF: '20005', PBOOTF: '20013',
    CLIF: 'filcli01-' + h.slice(0, 6), VCF: 'FILCLI01', PCLIF: '20006',
    RTR: 'rtr01-' + h, VRT: 'RTR01', PRTR: '20007', PBOOTR: '20014',
    // Fase 3 · grupo 2 (X6–X11): servidor de serviços (membro, não DC), VPN dedicada e cliente de boot pela rede
    SRV4: 'srv04-' + h, VS4: 'SRV04', IP4: net + '.8', PSRV4: '20008', PBOOT4: '20015', NATNET4: 'Acesso Remoto SRV04', P4: '20008',
    VPN: 'vpn01-' + h, VVPN: 'VPN01', IPVPN: net + '.9', PVPN: '51820', PVPNSSH: '20009', NATNETV: 'Rede VPN01',
    WGNET: '10.99.' + b + '.0/24', WGSRV: '10.99.' + b + '.1', WGCLI: '10.99.' + b + '.2', WGCLI2: '10.99.' + b + '.3',
    VPXE: 'PXE01', WEBN: 'intranet', HTTPS4: 'intranet.' + n + '.' + s, FQDN4: 'srv04-' + h + '.' + n + '.' + s,
    FNET: '172.16.' + b, FREDE: '172.16.' + b + '.0/24', FGW: '172.16.' + b + '.1', FIP1: '172.16.' + b + '.2', FPRT: '172.16.' + b + '.5',
    FD1: '172.16.' + b + '.11', FD2: '172.16.' + b + '.254', FLAN: 'FIL-B' + XX, FREV: b + '.16.172.in-addr.arpa',
    FDOM: 'filial.' + n + '.' + s, FNB: ('FIL' + n).toUpperCase().slice(0, 15),
    // turma: o backup agendado cai dentro do horário da aula (VM ligada)
    TURNO: TURNOS[okTurno(lab.tu)][0], BKTIME: okTime(lab.bk, TURNOS[okTurno(lab.tu)][1])
  };
}
var LAB = Object.assign({}, DEF, LS.get('wsv2.lab', {}));
var S = calc(LAB);
var NAMES = LS.get('wsv2.names', {});
function isDef() { return S.X === '31' && S.NOME === 'daniel' && S.SOBRENOME === 'santos'; }
var TOK = /\{\{([A-Z0-9]+)\}\}/g;
function repl(t) { return String(t).replace(TOK, function (m, k) { return S[k] != null ? S[k] : m; }); }

/* ================= tokens no texto ================= */
function wrapTokens(root) {
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
    if (n.nodeValue.indexOf('{{') < 0) return NodeFilter.FILTER_REJECT;
    var p = n.parentElement;
    if (!p || p.closest('pre,script,style,svg,textarea,.dg')) return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT;
  } });
  var list = []; while (w.nextNode()) list.push(w.currentNode);
  list.forEach(function (n) {
    var p = n.parentElement, v = n.nodeValue, m1 = /^\s*\{\{([A-Z0-9]+)\}\}\s*$/.exec(v);
    if (m1 && p.classList.contains('tk') && p.childNodes.length === 1) { p.setAttribute('data-tok', m1[1]); return; }
    var frag = document.createDocumentFragment(), last = 0, m;
    TOK.lastIndex = 0;
    while ((m = TOK.exec(v))) {
      if (m.index > last) frag.appendChild(document.createTextNode(v.slice(last, m.index)));
      var sp = document.createElement('span'); sp.className = 'tk'; sp.setAttribute('data-tok', m[1]);
      frag.appendChild(sp); last = m.index + m[0].length;
    }
    if (last < v.length) frag.appendChild(document.createTextNode(v.slice(last)));
    p.replaceChild(frag, n);
  });
}

/* ================= blocos de código ================= */
var CODES = [];
var KW = { 'foreach': 1, 'if': 1, 'else': 1, 'elseif': 1, 'function': 1, 'in': 1, 'return': 1, 'try': 1, 'catch': 1, 'finally': 1, 'param': 1, 'while': 1, 'switch': 1, 'for': 1, 'do': 1, 'until': 1, 'break': 1, 'continue': 1, 'throw': 1 };
function hl(raw, lang) {
  var src = String(raw).replace(TOK, function (m, k) { return S[k] != null ? '\u0001' + k + '\u0002' : m; });
  var o = '';
  function sp(c, t) { return '<span class="h-' + c + '">' + esc(t) + '</span>'; }
  if (lang === 'plain') { o = esc(src); }
  else {
    var i = 0, n = src.length, c, j, m, prev;
    while (i < n) {
      c = src.charAt(i); prev = i > 0 ? src.charAt(i - 1) : '\n';
      if (c === '\u0001') { j = src.indexOf('\u0002', i); if (j < 0) j = n - 1; o += src.slice(i, j + 1); i = j + 1; continue; }
      if (c === '#') { j = src.indexOf('\n', i); if (j < 0) j = n; o += sp('c', src.slice(i, j)); i = j; continue; }
      if (c === '"' || c === "'") {
        j = i + 1;
        while (j < n) {
          if (c === '"' && src.charAt(j) === '`') { j += 2; continue; }
          if (src.charAt(j) === c) { if (src.charAt(j + 1) === c) { j += 2; continue; } break; }
          j++;
        }
        o += sp('s', src.slice(i, j + 1)); i = j + 1; continue;
      }
      if (c === '$') {
        m = /^\$(\{[^}]*\}|[A-Za-z_]\w*(:[A-Za-z_]\w*)?|[_?^$])?/.exec(src.slice(i, i + 80));
        var tv = m && m[0] ? m[0] : '$'; o += sp('v', tv); i += tv.length; continue;
      }
      if (c === '-' && /[A-Za-z]/.test(src.charAt(i + 1)) && /[\s(,|]/.test(prev)) {
        m = /^-[A-Za-z]\w*/.exec(src.slice(i, i + 60)); o += sp('p', m[0]); i += m[0].length; continue;
      }
      if (/[A-Za-z_]/.test(c) && !/[\w.\-\\\/:]/.test(prev)) {
        m = /^[A-Za-z_]\w*(?:-[A-Za-z]\w*)*/.exec(src.slice(i, i + 90)); var wd = m[0];
        if (/^[A-Z][a-z]+-[A-Z]/.test(wd)) o += sp('f', wd);
        else if (KW[wd]) o += sp('k', wd);
        else o += esc(wd);
        i += wd.length; continue;
      }
      o += esc(c); i++;
    }
  }
  return o.replace(/\u0001([A-Z0-9]+)\u0002/g, function (mm, k) { return '<span class="tv">' + esc(S[k]) + '</span>'; });
}
function copyText(text, btn) {
  function done(ok) { btn.textContent = ok ? 'Copiado ✓' : 'Selecione e copie'; setTimeout(function () { btn.textContent = 'Copiar'; }, 1600); }
  function fallback() {
    try {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      var ok = document.execCommand('copy'); document.body.removeChild(ta); done(ok);
    } catch (e) { done(false); }
  }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }).catch(fallback); return;
    }
  } catch (e) { /* segue para o fallback */ }
  fallback();
}
function viewsIn(root) { root = root || document; return root.matches && root.matches('article.view') ? [root] : $$('article.view', root); }
function initCode(root) {
  $$('pre', root).forEach(function (pre) {
    if (pre.parentElement && pre.parentElement.classList.contains('cb')) return;   // já preparado
    var code = pre.querySelector('code') || pre;
    var raw = code.textContent.replace(/^\n/, '').replace(/\s+$/, '');
    var lang = (code.classList.contains('plain') || pre.classList.contains('plain')) ? 'plain' : 'ps';
    var lbl = pre.getAttribute('data-l') || (lang === 'ps' ? 'PowerShell' : 'Texto');
    var box = document.createElement('div'); box.className = 'cb';
    var head = document.createElement('div'); head.className = 'cbh';
    var ls = document.createElement('span'); head.appendChild(ls);
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cp'; btn.textContent = 'Copiar';
    btn.addEventListener('click', function () {
      // todo script copiado leva o bloco de autoria no topo (autoria.js)
      var go = function () { copyText(window.LAB_AUTHOR ? LAB_AUTHOR.wrap(repl(raw), lang, repl(lbl), pre) : repl(raw), btn); };
      if (pre.hasAttribute('data-confirm') && window.RNET) RNET.confirmBatch(go); else go();
    });
    head.appendChild(btn);
    // ⬇️ Baixar: o mesmo script como arquivo .sh/.ps1, já com o cabeçalho de autoria
    if ((lang === 'sh' || lang === 'ps') && raw.split('\n').filter(function (l) { return l.trim(); }).length >= 3) {
      var bw = document.createElement('span'); bw.className = 'cbtns';
      var bd = document.createElement('button'); bd.type = 'button'; bd.className = 'cp dl'; bd.textContent = '⬇️ Baixar';
      bd.title = 'Baixar como arquivo ' + (lang === 'ps' ? '.ps1' : '.sh') + ' (com o cabeçalho de autoria)';
      bd.addEventListener('click', function () {
        if (!window.LAB_AUTHOR) return;
        var n = LAB_AUTHOR.download(repl(raw), lang, repl(lbl), pre);
        bd.textContent = '✓ baixado'; bd.title = n; setTimeout(function () { bd.textContent = '⬇️ Baixar'; }, 2200);
      });
      head.removeChild(btn); bw.appendChild(bd); bw.appendChild(btn); head.appendChild(bw);
    }
    pre.parentNode.insertBefore(box, pre); box.appendChild(head); box.appendChild(pre);
    CODES.push({ code: code, raw: raw, lang: lang, lbl: lbl, ls: ls });
  });
}
function renderCode() { CODES.forEach(function (c) { c.code.innerHTML = hl(c.raw, c.lang); c.ls.textContent = repl(c.lbl); }); }

/* ================= diagramas ================= */
var T = esc;
function svg(w, h, body, label) {
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + T(label) + '" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah"/></marker></defs>' + body + '</svg>';
}
function box(x, y, w, h, cls, l1, l2, l3) {
  var s = '<rect class="bx ' + (cls || '') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12"/>';
  var lines = [l1, l2, l3].filter(function (v) { return v != null && v !== ''; });
  var ty = y + h / 2 - ((lines.length - 1) * 17) / 2 + 5, cx = x + w / 2;
  lines.forEach(function (t, i) { s += '<text x="' + cx + '" y="' + (ty + i * 17) + '" text-anchor="middle" class="' + (i === 0 ? 't1' : i === 1 ? 't2' : 't3') + '">' + T(t) + '</text>'; });
  return s;
}
function ln(d, cls, arrow) { return '<path d="' + d + '" class="ln ' + (cls || '') + '"' + (arrow ? ' marker-end="url(#ah)"' : '') + '/>'; }
function tx(x, y, t, cls, anchor) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" class="' + (cls || 't3') + '">' + T(t) + '</text>'; }
function pk(path, dur, begin, cls) { return '<circle r="5" class="pk ' + (cls || '') + '"><animateMotion dur="' + dur + 's" begin="' + (begin || 0) + 's" repeatCount="indefinite" path="' + path + '"/></circle>'; }
function pill(x, y, w, t, cls) { return '<rect class="bx ' + (cls || 'gpo') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="22" rx="11"/>' + tx(x + 10, y + 15, t, 'tg', 'start'); }
function seqPk(path, i, n, total, cls) {
  var a = (i / n + 0.002).toFixed(3), b = ((i + 0.85) / n).toFixed(3);
  return '<circle r="6" class="pk ' + (cls || '') + '" opacity="0"><animateMotion dur="' + total + 's" repeatCount="indefinite" path="' + path + '" keyPoints="0;0;1;1" keyTimes="0;' + a + ';' + b + ';1" calcMode="linear"/>' +
    '<animate attributeName="opacity" dur="' + total + 's" repeatCount="indefinite" values="0;1;0;0" keyTimes="0;' + a + ';' + b + ';1" calcMode="discrete"/></circle>';
}
function seq(cols, msgs, title) {
  var top = 78, rowH = 56, H = top + msgs.length * rowH + 24, s = '';
  cols.forEach(function (c) { s += box(c.x - 120, 12, 240, 52, c.cls, c.t1, c.t2); s += '<line x1="' + c.x + '" y1="64" x2="' + c.x + '" y2="' + (H - 10) + '" class="ln dsh"/>'; });
  msgs.forEach(function (m, i) {
    var y = top + 26 + i * rowH, x1 = cols[m.f].x, x2 = cols[m.t].x, dir = x2 > x1 ? 1 : -1, mx = (x1 + x2) / 2;
    s += ln('M' + x1 + ' ' + y + ' L' + (x2 - dir * 3) + ' ' + y, m.cls || 'ac', true);
    s += tx(mx, y - 9, (i + 1) + '. ' + m.l, 'lbl');
    if (m.s) s += tx(mx, y + 17, m.s, 'lbl2');
    s += seqPk('M' + x1 + ' ' + y + ' L' + x2 + ' ' + y, i, msgs.length, msgs.length * 1.7, m.pc);
  });
  return svg(960, H, s, title);
}
function curve(ax, ay, bx, by) { var mx = (ax + bx) / 2; return 'M' + ax + ' ' + ay + ' C' + mx + ' ' + ay + ' ' + mx + ' ' + by + ' ' + bx + ' ' + by; }

var DG = {};
DG.topologia = function (S) {
  var s = '';
  s += '<rect class="bx cy" x="40" y="14" width="880" height="42" rx="12"/>' + tx(480, 41, '☁️ Internet + acesso remoto — placa 1: Rede NAT “Acesso Remoto <VM>” (uma por VM) · 127.0.0.1:' + S.PSRV1 + '–' + S.PCLI1 + ' → :' + S.GPORT, 't1');
  s += ln('M185 56 V110', 'dsh') + ln('M480 56 V110', 'dsh');
  s += box(60, 110, 250, 92, 'srv', '🖥️ ' + S.SRV1, 'LAN ' + S.IP1 + '/24', 'DC · DNS · DHCP · Arquivos');
  s += box(355, 110, 250, 92, 'srv dash', '🖥️ ' + S.SRV2, 'LAN ' + S.IP2 + '/24', '2º DC — atividade FSMO');
  s += box(650, 110, 250, 92, 'ghost', '🧱 Gateway ' + S.GW, 'reservado — futuro firewall', 'sem uso no laboratório');
  s += ln('M185 202 V262', 'ac') + ln('M480 202 V262', 'ac dsh') + ln('M775 202 V262', 'dsh');
  s += '<rect class="bx net" x="40" y="262" width="880" height="44" rx="12"/>' + tx(480, 289, '🔀 Rede Interna “' + S.LAN + '” · ' + S.REDE + ' · switch virtual isolado', 't1');
  s += ln('M305 306 V360', 'ok') + ln('M655 306 V360', 'ok');
  s += box(170, 360, 270, 92, 'cli', '💻 ' + S.CLI1, 'Windows 10/11 · Financeiro', 'DHCP ' + S.D1 + ' – ' + S.D2);
  s += box(520, 360, 270, 92, 'cli', '💻 ' + S.CLI2, 'Windows 10/11 · RH', 'DHCP ' + S.D1 + ' – ' + S.D2);
  s += pill(370, 366, 64, '🌐 NAT', 'cy') + pill(720, 366, 64, '🌐 NAT', 'cy');
  s += pk('M305 360 V284 H185 V202', 3.4, 0, 'ok') + pk('M185 202 V284 H655 V360', 3.4, -1.7, '') + pk('M480 202 V284 H305 V360', 4.2, -0.8, 'v');
  s += tx(480, 486, '━ cabo LAN (Rede Interna)   ┅ NAT / reservado   ● DHCP · DNS · Kerberos · SMB', 'lbl2');
  return svg(960, 500, s, 'Topologia do laboratório');
};
DG.hierarquia = function (S) {
  var s = '';
  s += box(400, 12, 200, 48, 'net', '🌳 Floresta', S.DOM) + ln('M500 60 V92', '');
  s += box(370, 92, 260, 56, 'srv', '🏛️ Domínio ' + S.DOM, S.DN);
  s += pill(645, 96, 320, '📜 Default Domain Policy · senhas e bloqueio') + pill(645, 122, 320, '📜 GPO_DOM_AVISOLEGAL  🔒 Imposta');
  s += ln('M500 148 V176', '') + ln('M155 176 H675', '') + ln('M155 176 V200', '') + ln('M395 176 V200', 'dsh') + ln('M675 176 V200', '');
  s += box(40, 200, 230, 52, 'cy', '📁 OU Domain Controllers', S.SRV1 + ' · ' + S.SRV2);
  s += box(290, 200, 210, 52, 'ghost', 'Users · Computers', 'contêineres — sem GPO');
  s += box(560, 200, 230, 52, 'net', '📁 OU Empresa', 'raiz da empresa');
  s += pill(40, 258, 230, '📜 Default DC Policy') + pill(40, 284, 230, '📜 GPO_SEG_SPOOLER_DC · AUDITORIA');
  s += ln('M675 252 V296', '') + ln('M430 296 H870', '') + ln('M430 296 V320', '') + ln('M650 296 V320', '') + ln('M870 296 V320', '');
  s += box(330, 320, 200, 50, 'net', '📁 Usuarios', '10 usuários');
  s += box(560, 320, 180, 50, 'net', '📁 Grupos', 'GG_* · DL_FS_*');
  s += box(770, 320, 200, 50, 'net', '📁 Computadores', S.CLI1 + ' · ' + S.CLI2);
  s += pill(110, 334, 210, '📜 GPO_USR_* · USB · MAPAS');
  s += tx(650, 392, 'GPO não se aplica a grupos', 't3');
  s += pill(770, 376, 200, '📜 GPO_PC_* · LAPS · SMB');
  s += ln('M430 370 V420', '') + ln('M190 420 H550', '');
  var set = [['RH', '👔 Ana', '🎓 Bia'], ['Financeiro', '👔 Carlos', '🎓 Duda · Eduardo'], ['Diretoria', '👔 Fernanda', '🎓 Gabriel'], ['Comercial', '👔 Helena', '🎓 Igor · Julia']];
  set.forEach(function (st, i) {
    var x = 135 + i * 120, cx = x + 55;
    s += ln('M' + cx + ' 420 V440', '') + box(x, 440, 110, 44, 'cli', '📁 ' + st[0]);
    s += tx(cx, 504, st[1], 't3') + tx(cx, 521, st[2], 't3');
  });
  s += pk('M500 148 V176 H675 V296 H430 V420 H190 V440', 4.5, 0, 'wr') + pk('M500 148 V176 H675 V296 H870 V320', 3.6, -1.8, 'wr') + pk('M500 148 V176 H155 V200', 3, -0.6, 'wr');
  s += tx(500, 575, '📜 GPO vinculada · ● amarelo = herança descendo pela árvore (Domínio → OU → sub-OU)', 'lbl2');
  return svg(1000, 590, s, 'Hierarquia de domínio, OUs e GPOs');
};
DG.dnsZona = function (S) {
  var s = '';
  function panel(x, y, w, h, cls, t1, t2, rows) {
    var r = '<rect class="bx ' + cls + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="14"/>';
    r += tx(x + 16, y + 26, t1, 't1', 'start') + tx(x + 16, y + 44, t2, 't3', 'start');
    rows.forEach(function (rw, i) {
      var yy = y + 72 + i * 23;
      r += '<text x="' + (x + 16) + '" y="' + yy + '" class="tg">' + T(rw[0]) + '</text>' + tx(x + 72, yy, rw[1], 'lbl', 'start') + tx(x + 262, yy, '→ ' + rw[2], 'lbl2', 'start');
    });
    return r;
  }
  s += panel(20, 16, 450, 300, 'srv', '🧭 Zona direta ' + S.DOM, 'integrada ao AD · DomainDnsZones · somente atualizações seguras', [
    ['SOA', '@', S.SRV1], ['NS', '@', S.SRV1], ['A', '@ (domínio)', S.IP1], ['A', S.SRV1, S.IP1], ['A', S.SRV2, S.IP2 + ' (L9)'],
    ['A', S.CLI1, 'dinâmico (DHCP)'], ['A', 'intranet', S.IP1], ['SRV', '_ldap._tcp', S.SRV1 + ':389'], ['SRV', '_kerberos._tcp', S.SRV1 + ':88']]);
  s += panel(490, 16, 450, 170, 'net', '🧭 _msdcs.' + S.DOM, 'ForestDnsZones · localizador de DC', [
    ['SRV', '_ldap._tcp.dc', S.SRV1 + ':389'], ['SRV', '_kerberos._tcp.dc', S.SRV1 + ':88'], ['SRV', '_ldap._tcp.gc', S.SRV1 + ':3268'], ['CNAME', '<GUID-do-DC>', S.SRV1 + ' (replicação)']]);
  s += panel(490, 200, 450, 116, 'cli', '↩️ Zona reversa ' + S.REV, 'IP → nome (PTR)', [['PTR', '2', S.SRV1 + '.' + S.DOM], ['PTR', '3', S.SRV2 + '.' + S.DOM]]);
  s += box(20, 336, 450, 62, 'cy', '↗️ Encaminhadores', '10.0.x.3 (NAT, conferido) · 1.1.1.1 · 8.8.8.8');
  s += box(560, 336, 380, 62, 'ghost', '☁️ Internet', 'nomes externos: microsoft.com, gov.br…');
  s += ln('M470 367 H556', 'ac flow', true) + pk('M470 367 H560', 1.8, 0, '');
  return svg(960, 412, s, 'Zonas DNS do domínio');
};
DG.dnsFluxo = function (S) {
  return seq([
    { x: 130, cls: 'cli', t1: '💻 ' + S.CLI1, t2: 'cliente do domínio' },
    { x: 480, cls: 'srv', t1: '🧭 DNS', t2: S.SRV1 + ' · ' + S.IP1 },
    { x: 830, cls: 'srv', t1: '🏛️ DC — LDAP/Kerberos', t2: S.SRV1 }
  ], [
    { f: 0, t: 1, l: 'SRV? _ldap._tcp.dc._msdcs', s: '…' + S.DOM },
    { f: 1, t: 0, l: S.SRV1 + ' porta 389', s: 'prioridade 0 · peso 100', cls: 'ok', pc: 'ok' },
    { f: 0, t: 1, l: 'A? ' + S.SRV1, s: 'nome completo: ' + S.SRV1 + '.' + S.DOM },
    { f: 1, t: 0, l: S.IP1, s: 'registro A (Netlogon)', cls: 'ok', pc: 'ok' },
    { f: 0, t: 2, l: 'LDAP 389 — “ping” do localizador', s: 'confirma o DC e descobre o site', pc: 'v', cls: 'v' },
    { f: 0, t: 2, l: 'Kerberos 88 — AS-REQ (usuário + hora)', s: 'relógio fora de ±5 min = falha', pc: 'v', cls: 'v' },
    { f: 2, t: 0, l: 'TGT emitido ✔ — logon concluído', s: 'depois: tíquetes de serviço (SMB, LDAP…)', cls: 'ok', pc: 'ok' },
    { f: 0, t: 1, l: 'A? www.microsoft.com', s: 'nome externo → encaminhador (DNS da NAT 10.0.x.3)', pc: 'wr', cls: 'wr' }
  ], 'Fluxo DNS e Kerberos para localizar o DC');
};
DG.dora = function (S) {
  return seq([
    { x: 200, cls: 'cli', t1: '💻 ' + S.CLI1, t2: 'sem IP (0.0.0.0)' },
    { x: 760, cls: 'srv', t1: '📡 DHCP · ' + S.SRV1, t2: S.IP1 + ' · escopo ' + S.LAN }
  ], [
    { f: 0, t: 1, l: 'DISCOVER (broadcast)', s: '0.0.0.0:68 → 255.255.255.255:67', pc: 'wr', cls: 'wr' },
    { f: 1, t: 0, l: 'OFFER ' + S.D1, s: 'oferta do escopo ' + S.D1 + ' – ' + S.D2, cls: 'ok', pc: 'ok' },
    { f: 0, t: 1, l: 'REQUEST (broadcast)', s: '“aceito a oferta de ' + S.IP1 + '”', pc: 'wr', cls: 'wr' },
    { f: 1, t: 0, l: 'ACK ✔ concessão de 8 dias', s: '006 DNS ' + S.IP1 + ' · 015 ' + S.DOM + ' · sem 003', cls: 'ok', pc: 'ok' },
    { f: 0, t: 1, l: 'RENEW (unicast) a 50% da concessão', s: '4 dias depois, direto ao servidor', pc: 'v', cls: 'v' }
  ], 'Processo DHCP DORA');
};
DG.gpoLSDOU = function (S) {
  var L = [
    ['L · Local', 'gpedit.msc do próprio computador', 630],
    ['S · Site', 'Default-First-Site-Name (raro na prática)', 560],
    ['D · Domínio ' + S.DOM, 'Default Domain Policy · GPO_DOM_AVISOLEGAL', 490],
    ['OU · Empresa', 'herda do domínio', 420],
    ['OU · Usuarios', 'GPO_USR_PAPELPAREDE · GPO_USB_ESTAGIARIOS', 350],
    ['OU · RH', 'a mais próxima do objeto vence em conflito', 320]
  ], s = '';
  L.forEach(function (l, i) {
    var w = l[2], x = 345 - w / 2, y = 16 + i * 62;
    s += box(x, y, w, 50, i === 2 ? 'srv' : i > 2 ? 'net' : 'ghost', l[0], l[1]);
    if (i === 2) s += pill(x + w - 112, y - 10, 104, '🔒 Imposta', 'bad');
    if (i < L.length - 1) s += ln('M345 ' + (y + 50) + ' V' + (y + 62), 'wr', true);
  });
  s += box(245, 398, 200, 46, 'cli', '👤 ana.souza @ ' + S.CLI2, 'resultado final (RSoP)');
  s += ln('M345 376 V396', 'wr', true);
  s += pk('M345 8 V400', 4.2, 0, 'wr');
  var notes = ['💻 Computador: aplica no boot', '👤 Usuário: aplica no logon', '🔄 A cada 90 min ± 30 (DC: 5 min)', '⚡ gpupdate /force', '🔒 Imposta: vence tudo abaixo', '⛔ Bloquear herança: ignora acima', '     (exceto as Impostas)', '🎯 Filtragem de segurança / WMI', '🔁 Loopback: usuário conforme o PC'];
  s += '<rect class="bx" x="692" y="16" width="262" height="' + (notes.length * 26 + 26) + '" rx="14"/>';
  notes.forEach(function (t, i) { s += tx(706, 44 + i * 26, t, 'lbl2', 'start'); });
  return svg(960, 460, s, 'Ordem de processamento de GPO LSDOU');
};
DG.agdlp = function (S) {
  var s = '';
  [['A — contas', 95], ['G — global do setor', 295], ['G — agregador', 505], ['DL — domínio local', 720], ['P — permissão', 922]].forEach(function (h) { s += tx(h[1], 30, h[0], 'lbl'); });
  s += box(20, 80, 150, 50, 'cli', '👔 Ana Souza', 'ana.souza') + box(20, 280, 150, 50, 'cli', '🎓 Bia Lima', 'bia.lima');
  s += box(200, 80, 190, 50, 'srv', 'GG_RH_GERENTES', 'global') + box(200, 280, 190, 50, 'srv', 'GG_RH_ESTAGIARIOS', 'global');
  s += box(420, 150, 170, 46, 'srv dash', 'GG_GERENTES', 'agrega os 4 setores') + box(420, 350, 170, 46, 'srv dash', 'GG_ESTAGIARIOS', 'agrega os 4 setores');
  s += box(620, 60, 200, 46, 'net', 'DL_FS_RH_TOTAL', 'domínio local') + box(620, 150, 200, 46, 'net', 'DL_FS_PUBLICO_TOTAL', 'domínio local');
  s += box(620, 260, 200, 46, 'net', 'DL_FS_RH_LEITURA', 'domínio local') + box(620, 350, 200, 46, 'net', 'DL_FS_PUBLICO_LEITURA', 'domínio local');
  s += box(858, 110, 128, 60, 'gpo', '📁 RH', 'M · RX') + box(858, 300, 128, 60, 'gpo', '📁 Publico', 'M · RX');
  var E = [[170, 105, 200, 105, 'ok'], [390, 105, 620, 83, 'ac'], [390, 105, 420, 173, 'ac'], [590, 173, 620, 173, 'ac'], [820, 83, 858, 140, 'wr'], [820, 173, 858, 330, 'wr'],
    [170, 305, 200, 305, 'ok'], [390, 305, 620, 283, 'ac'], [390, 305, 420, 373, 'ac'], [590, 373, 620, 373, 'ac'], [820, 283, 858, 140, 'v'], [820, 373, 858, 330, 'v']];
  E.forEach(function (e) { s += ln(curve(e[0], e[1], e[2], e[3]), e[4]); });
  s += pk('M170 105 H390 C505 105 505 83 620 83 H820 C839 83 839 140 858 140', 4, 0, 'ok');
  s += pk('M170 105 H390 C405 105 405 173 420 173 H820 C839 173 839 330 858 330', 4, -2, 'ok');
  s += pk('M170 305 H390 C505 305 505 283 620 283 H820 C839 283 839 140 858 140', 4, -1, 'v');
  s += pk('M170 305 H390 C405 305 405 373 420 373 H820 C839 373 839 330 858 330', 4, -3, 'v');
  s += tx(500, 425, 'linha amarela = Modificar (M) · linha roxa = Ler e executar (RX) · trocar a Bia de cargo = trocar 1 grupo global', 'lbl2');
  return svg(1000, 440, s, 'Modelo AGDLP');
};
DG.fsmo = function (S) {
  var s = '';
  s += '<rect class="bx bad" x="30" y="50" width="260" height="320" rx="16"/>' + tx(160, 80, '🖥️ ' + S.SRV1, 't1') + tx(160, 100, S.IP1 + ' · disco falhando ⚠️', 't2');
  s += '<rect class="bx srv" x="710" y="50" width="260" height="320" rx="16"/>' + tx(840, 80, '🖥️ ' + S.SRV2, 't1') + tx(840, 100, S.IP2 + ' · novo DC + GC + DNS', 't2');
  var R = [['Schema Master', 'floresta'], ['Domain Naming Master', 'floresta'], ['PDC Emulator', 'domínio'], ['RID Master', 'domínio'], ['Infrastructure Master', 'domínio']];
  R.forEach(function (r, i) {
    var a = (0.08 + 0.13 * i).toFixed(2), b = (0.16 + 0.13 * i).toFixed(2), y = 122 + i * 46;
    s += '<g><animateTransform attributeName="transform" type="translate" dur="10s" repeatCount="indefinite" values="0 0;0 0;680 0;680 0" keyTimes="0;' + a + ';' + b + ';1"/>' +
      '<rect class="bx gpo" x="50" y="' + y + '" width="232" height="36" rx="18"/>' + tx(64, y + 23, r[0], 'lbl', 'start') + tx(272, y + 23, r[1], 'lbl2', 'end') + '</g>';
  });
  s += ln('M300 210 H700', 'ac flow', true) + tx(500, 196, 'Move-ADDirectoryServerOperationMasterRole', 'lbl') + tx(500, 232, 'transfer: os dois DCs online', 'lbl2');
  s += box(30, 392, 460, 92, 'srv', '🅰️ Transfer (planejado)', 'origem online · passagem coordenada', 'sem -Force · depois rebaixa o antigo');
  s += box(510, 392, 460, 92, 'bad', '🅱️ Seize (emergência)', 'origem perdida para sempre', '-Force / ntdsutil seize · o DC antigo nunca volta');
  return svg(1000, 500, s, 'Transferência dos papéis FSMO');
};
DG.relacoes = function (S) {
  var s = '', C = [480, 250];
  var N = [
    [480, 44, '🧭 DNS', 'localiza DCs (SRV)', 'zonas integradas ao AD', 'ac'],
    [790, 112, '📡 DHCP', 'opção 006 → DNS do AD', 'autorizado no AD', 'cy'],
    [830, 270, '📜 GPO', 'objeto no AD + SYSVOL', 'vinculada a site/domínio/OU', 'gpo'],
    [770, 432, '🗂️ OUs', 'organizam objetos', 'alvo de GPO e delegação', 'net'],
    [480, 470, '👥 Grupos', 'AGDLP', 'entram nas ACLs', 'srv'],
    [190, 432, '🔐 Arquivos', 'SMB + NTFS + ABE', 'permissão por grupo', 'cli'],
    [130, 270, '🎫 Kerberos', 'TGT e tíquetes', 'depende da hora (PDC)', 'net'],
    [170, 112, '🔁 FSMO · 🛡️ LAPS', 'papéis únicos', 'senha local guardada no AD', 'bad']
  ];
  N.forEach(function (n) { s += ln('M' + C[0] + ' ' + C[1] + ' L' + n[0] + ' ' + n[1], 'flow ' + (n[5] === 'gpo' ? 'wr' : n[5] === 'cli' ? 'ok' : 'ac')); });
  s += ln('M790 112 Q 660 40 560 44', 'dsh v', true) + tx(690, 58, 'registra clientes', 'lbl2');
  s += ln('M830 300 Q 850 380 820 420', 'dsh wr', true) + tx(880, 370, 'vínculo', 'lbl2');
  s += ln('M400 470 Q 300 470 260 450', 'dsh ok', true) + tx(330, 490, 'ACL', 'lbl2');
  s += ln('M130 240 Q 200 70 400 44', 'dsh v', true) + tx(220, 70, 'acha o KDC', 'lbl2');
  N.forEach(function (n) { s += box(n[0] - 105, n[1] - 32, 210, 64, n[5], n[2], n[3], n[4]); });
  s += box(C[0] - 110, C[1] - 38, 220, 76, 'srv', '🏛️ AD DS', S.DOM, 'identidade · autenticação · diretório');
  return svg(960, 520, s, 'Relação entre AD DS, DNS, DHCP, GPO, OUs, grupos e arquivos');
};
DG.ipbar = function (S) {
  var seg = [['.0', 'Rede', 'net'], ['.1', 'Gateway (reservado)', 'res'], ['.2', S.SRV1, 'srv'], ['.3', S.SRV2, 'srv'], ['.4', S.SRV3, 'res'], ['.5', 'Impressora', 'res'], ['.6', 'Access point', 'res'], ['.7', 'Switch', 'res'], ['.8–.10', 'Expansão', 'res'], ['.11 – .254', 'Escopo DHCP · 244 endereços', 'dhcp'], ['.255', 'Broadcast', 'net']];
  return '<div class="ipbar" role="img" aria-label="Faixas de IP da rede ' + T(S.REDE) + '">' + seg.map(function (x) { return '<div class="' + x[2] + '"><b>' + T(x[0]) + '</b><span>' + T(x[1]) + '</span></div>'; }).join('') + '</div>';
};
DG.abe = function (S) {
  function win(title, items, foot) {
    return '<div class="win"><div class="wh"><i></i><i></i><i></i><span>' + T(title) + '</span></div><div class="wb">' +
      items.map(function (it) { return '<div class="f ' + (it[2] || '') + '">📁 ' + T(it[0]) + '<em>' + T(it[1]) + '</em></div>'; }).join('') +
      (foot ? '<div class="small mut" style="margin-top:8px">' + T(foot) + '</div>' : '') + '</div></div>';
  }
  return '<div class="abe">' +
    win('Antes do ABE · \\\\' + S.SRV1 + '\\Dados · bia.lima', [['RH', '👁 leitura', 'ok'], ['Financeiro', '⛔ acesso negado', 'x'], ['Diretoria', '⛔ acesso negado', 'x'], ['Comercial', '⛔ acesso negado', 'x'], ['Publico', '👁 leitura', 'ok']], 'Vê o nome de tudo — e descobre a estrutura da empresa.') +
    win('Depois do ABE · \\\\' + S.SRV1 + '\\Dados · bia.lima', [['RH', '👁 leitura', 'ok'], ['Publico', '👁 leitura', 'ok']], '🙈 3 pastas ocultas: só aparece o que ela consegue abrir.') + '</div>';
};
function renderDG() { $$('.dg[data-dg]').forEach(function (d) { var f = DG[d.getAttribute('data-dg')]; d.innerHTML = f ? f(S) : ''; }); if (window.RNET) RNET.render(); }

/* ================= rolagem estável =================
   Trocar uma aba nunca tira a barra clicada do lugar. Como a aba escolhida é uma preferência
   global (todos os grupos PowerShell/GUI da página trocam juntos), grupos ACIMA mudam de altura
   e empurrariam a tela — cada navegador compensa de um jeito. Aqui medimos a barra antes e
   depois da troca e devolvemos a diferença: ela fica no mesmo pixel, em qualquer tela. */
function keepInPlace(el, change) {
  var before = el && el.getBoundingClientRect ? el.getBoundingClientRect().top : null;
  // a ancoragem nativa do navegador (overflow-anchor) corrigiria junto e sobraria 1–2 px: desliga durante a troca
  var root = document.documentElement, prev = root.style.overflowAnchor;
  root.style.overflowAnchor = 'none';
  change();
  function fix() {
    if (before === null) return;
    var delta = el.getBoundingClientRect().top - before;
    if (Math.abs(delta) < 0.5) return;
    try { window.scrollBy({ top: delta, left: 0, behavior: 'instant' }); } catch (e) { window.scrollBy(0, delta); }
  }
  fix();
  // 2ª passada: emoji/fonte que só termina de desenhar depois da troca ainda mexe 1–2 px.
  // Só corrige se ninguém rolou a tela nesse meio-tempo (senão desfaria a rolagem do aluno).
  var y1 = window.pageYOffset;
  setTimeout(function () { if (Math.abs(window.pageYOffset - y1) < 1) fix(); root.style.overflowAnchor = prev; }, 80);
}
/* Altura ocupada pelas barras fixas (cabeçalho + abas da lição), medida na hora */
function stickyOffset() {
  var off = 0;
  [$('.top'), $('article.view.on .ltabs')].forEach(function (b) {
    if (!b || !b.offsetParent) return;
    var cs = getComputedStyle(b);
    if (cs.position !== 'sticky' && cs.position !== 'fixed') return;
    off = Math.max(off, (parseFloat(cs.top) || 0) + b.offsetHeight);
  });
  return off + 12;
}
/* Abas da lição: se o começo da seção ficou escondido atrás das barras, rola até ele;
   se já está visível, não mexe (a barra de abas, que é fixa, nunca sai do lugar). */
function revealTop(el) {
  if (!el) return;
  var off = stickyOffset(), top = el.getBoundingClientRect().top;
  if (top >= off - 1) return;
  var y = Math.max(0, top + window.pageYOffset - off);
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { window.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, y); }
}

/* ================= abas ================= */
function showLT(v, i, scroll) {
  var lt = v._lt; if (!lt) return;
  lt.secs.forEach(function (s, j) { s.classList.toggle('on', j === i); });
  lt.btns.forEach(function (b, j) { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
  lt.cur = i;
  // a barra de abas é fixa: só rola se o começo da seção ficou escondido atrás dela
  if (scroll) revealTop(lt.secs[i]);
}
function initLessonTabs(root) {
  viewsIn(root).forEach(function (v) {
    if (v._lt) return;
    var secs = $$('section.lt', v).filter(function (s) { return s.parentElement === v; });
    if (!secs.length) return;
    var bar = document.createElement('div'); bar.className = 'ltabs'; bar.setAttribute('role', 'tablist');
    var btns = [];
    secs.forEach(function (s, i) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = s.getAttribute('data-t');
      b.addEventListener('click', function () { showLT(v, i, true); }); bar.appendChild(b); btns.push(b);
      if (i < secs.length - 1) {
        var nx = document.createElement('div'); nx.className = 'ltnext';
        var nb = document.createElement('button'); nb.type = 'button'; nb.className = 'btn pri';
        nb.textContent = 'Próxima aba: ' + secs[i + 1].getAttribute('data-t') + ' →';
        nb.addEventListener('click', function () { showLT(v, i + 1, true); }); nx.appendChild(nb); s.appendChild(nx);
      }
    });
    secs[0].parentNode.insertBefore(bar, secs[0]);
    v._lt = { bar: bar, secs: secs, btns: btns, cur: 0 };
    showLT(v, 0, false);
  });
}
var PREF = LS.get('wsv2.pref', 'ps');
function selTab(t, i) { t._p.forEach(function (p, j) { p.classList.toggle('on', j === i); }); t._b.forEach(function (b, j) { b.classList.toggle('on', j === i); }); t._cur = i; }
function applyPref() {
  $$('.tabs').forEach(function (t) {
    if (!t._p) return;
    var i = -1; t._p.forEach(function (p, j) { if (i < 0 && p.getAttribute('data-k') === PREF) i = j; });
    selTab(t, i >= 0 ? i : (t._cur || 0));
  });
}
function initTabs(root) {
  $$('.tabs', root).forEach(function (t) {
    if (t._p) return;
    var panes = $$('.pane', t).filter(function (p) { return p.parentElement === t; });
    var bar = document.createElement('div'); bar.className = 'tabbar'; bar.setAttribute('role', 'tablist');
    panes.forEach(function (p, i) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = p.getAttribute('data-t');
      b.addEventListener('click', function () {
        var k = p.getAttribute('data-k');
        // a barra clicada fica no mesmo lugar da tela, mesmo que grupos acima mudem de altura
        keepInPlace(bar, function () { if (k === 'ps' || k === 'gui') { PREF = k; LS.set('wsv2.pref', PREF); applyPref(); } else selTab(t, i); });
      });
      bar.appendChild(b);
    });
    t.insertBefore(bar, t.firstChild); t._p = panes; t._b = Array.prototype.slice.call(bar.children); t._cur = 0;
  });
  applyPref();
}

/* ================= mini quiz ================= */
function initMQ(root) {
  $$('.mq', root).forEach(function (q) {
    if (q._mq) return; q._mq = 1;
    var a = parseInt(q.getAttribute('data-a'), 10), lis = $$('ol > li', q);
    lis.forEach(function (li, i) {
      li.setAttribute('tabindex', '0');
      function pick() { if (q.classList.contains('done')) return; q.classList.add('done'); li.classList.add(i === a ? 'r' : 'w'); if (lis[a]) lis[a].classList.add('r'); }
      li.addEventListener('click', pick);
      li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    });
  });
}

/* ================= navegação ================= */
var VIEWS = [], DONE = LS.get('wsv2.done', {});
function buildNav() {
  var nav = $('#nav'), g = null, html = '';
  VIEWS.forEach(function (v) {
    var gg = v.getAttribute('data-g');
    if (gg !== g) { g = gg; html += '<div class="ng" data-g="' + esc(g) + '">' + esc(g) + '</div>'; }
    var n = v.getAttribute('data-n');
    html += '<a class="ni" href="#' + v.getAttribute('data-h') + '" data-h="' + v.getAttribute('data-h') + '" data-g="' + esc(gg) + '"><span class="ic">' + esc(v.getAttribute('data-ico') || '•') + '</span><span class="lb">' + esc(v.getAttribute('data-nav')) + '</span>' + (n ? '<span class="nn">' + esc(n) + '</span>' : '') + '<span class="ck">✓</span></a>';
  });
  nav.innerHTML = html;
}
function addPrevNext() {
  VIEWS.forEach(function (v, i) {
    var p = VIEWS[i - 1], n = VIEWS[i + 1];
    var db = document.createElement('div'); db.className = 'donebar';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn';
    b.addEventListener('click', function () { var h = v.getAttribute('data-h'); DONE[h] = !DONE[h]; LS.set('wsv2.done', DONE); renderDone(); if (DONE[h]) toast('✓ Marcada como concluída'); });
    db.appendChild(b); v._doneBtn = b; v.appendChild(db);
    var pn = document.createElement('div'); pn.className = 'pn';
    pn.innerHTML = (p ? '<a href="#' + p.getAttribute('data-h') + '"><small>← Anterior</small>' + esc(p.getAttribute('data-nav')) + '</a>' : '<span></span>') +
      (n ? '<a class="nx" href="#' + n.getAttribute('data-h') + '"><small>Próxima →</small>' + esc(n.getAttribute('data-nav')) + '</a>' : '');
    v.appendChild(pn);
  });
}
function renderDone() {
  var c = 0;
  VIEWS.forEach(function (v) {
    var h = v.getAttribute('data-h'), d = !!DONE[h]; if (d) c++;
    var a = $('.ni[data-h="' + h + '"]'); if (a) a.classList.toggle('done', d);
    if (v._doneBtn) { v._doneBtn.textContent = d ? '✓ Concluída — clique para desmarcar' : 'Marcar como concluída'; v._doneBtn.className = d ? 'btn ok' : 'btn'; }
  });
  $('#progTxt').textContent = c + ' de ' + VIEWS.length + ' concluídas';
  $('#progBar').style.width = Math.round(100 * c / VIEWS.length) + '%';
}
function route() {
  var h = decodeURIComponent((location.hash || '').slice(1)), v = null;
  VIEWS.forEach(function (x) { if (x.getAttribute('data-h') === h) v = x; });
  if (!v) v = VIEWS[0];
  if (v.hasAttribute('data-lazy') && window.LAB_LAZY) LAB_LAZY.ensure(v, route);
  VIEWS.forEach(function (x) { x.classList.toggle('on', x === v); });
  $$('.ni').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-h') === v.getAttribute('data-h')); });
  $('#crumb').innerHTML = esc(v.getAttribute('data-g')) + ' › <b>' + esc(v.getAttribute('data-nav')) + '</b>';
  document.title = v.getAttribute('data-nav') + ' · Windows Server na Prática';
  // Sempre começa o tema pelo topo e pela primeira aba (Teoria)
  if (v._lt) showLT(v, 0, false);
  try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { try { window.scrollTo(0, 0); } catch (e2) { } }
  document.documentElement.scrollTop = 0; document.body.scrollTop = 0;
  $('#side').classList.remove('open');
  // Rola só o menu lateral até o item ativo (scrollIntoView também mexeria na página)
  var a = $('.ni.on'), side = $('#side');
  if (a && side) {
    var top = a.offsetTop - side.clientHeight / 2;
    if (a.offsetTop < side.scrollTop || a.offsetTop > side.scrollTop + side.clientHeight - 40) side.scrollTop = Math.max(0, top);
  }
}
function searchText(v) { v._txt = norm(v.getAttribute('data-nav') + ' ' + v.getAttribute('data-g') + ' ' + (v.getAttribute('data-txt') || '') + ' ' + v.textContent); }
function initSearch() {
  VIEWS.forEach(searchText);
  $('#navq').addEventListener('input', function () {
    var q = norm(this.value.trim());
    $$('.ni').forEach(function (a) { var v = VIEWS.filter(function (x) { return x.getAttribute('data-h') === a.getAttribute('data-h'); })[0]; a.style.display = !q || (v && v._txt.indexOf(q) >= 0) ? '' : 'none'; });
    $$('.ng').forEach(function (g) {
      var vis = $$('.ni').some(function (a) { return a.getAttribute('data-g') === g.getAttribute('data-g') && a.style.display !== 'none'; });
      g.style.display = vis ? '' : 'none';
    });
  });
}

/* ================= laboratório ================= */
function checkNames() {
  $$('#nameTbl input').forEach(function (inp) {
    var k = inp.getAttribute('data-k'), v = inp.value.trim().toLowerCase(), td = $('[data-ck="' + k + '"]');
    inp.placeholder = S[k] || '';
    if (!td) return;
    if (!v) { td.innerHTML = '<span class="mut">—</span>'; return; }
    if (v.length > 15) { td.innerHTML = '<span class="bad-i" title="Mais de 15 caracteres (limite NetBIOS)">⚠️ &gt;15</span>'; return; }
    td.innerHTML = v === S[k] ? '<span class="ok-i" title="No padrão">✅</span>' : '<span class="bad-i" title="Esperado: ' + esc(S[k]) + '">⚠️</span>';
  });
}
function initLab() {
  var iB = $('#inB'), iN = $('#inN'), iS = $('#inS'), iTu = $('#inTu'), iBk = $('#inBk');
  iB.value = LAB.b; iN.value = LAB.n; iS.value = LAB.s;
  if (iTu) { iTu.value = okTurno(LAB.tu); iBk.value = okTime(LAB.bk, TURNOS[iTu.value][1]); }
  function on() {
    var b = parseInt(iB.value, 10), err = [];
    if (!(b >= 1 && b <= 31)) err.push('A bancada vai de 1 a 31 (31 = professor).');
    if (!slug(iN.value)) err.push('Informe o nome.');
    if (!slug(iS.value)) err.push('Informe o sobrenome.');
    if (iBk && !okTime(iBk.value, '')) err.push('Horário do backup no formato HH:MM.');
    $('#labErr').textContent = err.join(' ');
    if (err.length) return;
    LAB = { b: b, n: iN.value, s: iS.value, tu: iTu ? iTu.value : DEF.tu, bk: iBk ? iBk.value : DEF.bk }; LS.set('wsv2.lab', LAB); S = calc(LAB); update();
  }
  [iB, iN, iS, iBk].forEach(function (i) { if (i) i.addEventListener('input', on); });
  // trocar o turno sugere um horário dentro da aula
  if (iTu) iTu.addEventListener('change', function () { iBk.value = TURNOS[iTu.value][1]; on(); });
  $('#labReset').addEventListener('click', function () {
    LAB = Object.assign({}, DEF); iB.value = LAB.b; iN.value = LAB.n; iS.value = LAB.s;
    if (iTu) { iTu.value = LAB.tu; iBk.value = LAB.bk; }
    LS.set('wsv2.lab', LAB); S = calc(LAB); $('#labErr').textContent = ''; update(); toast('Valores do professor restaurados');
  });
  $$('#nameTbl input').forEach(function (inp) {
    inp.value = NAMES[inp.getAttribute('data-k')] || '';
    inp.setAttribute('spellcheck', 'false'); inp.setAttribute('autocomplete', 'off');
    inp.addEventListener('input', function () { NAMES[inp.getAttribute('data-k')] = inp.value.trim(); LS.set('wsv2.names', NAMES); checkNames(); });
  });
}
function update() {
  $$('[data-tok]').forEach(function (el) { var k = el.getAttribute('data-tok'); el.textContent = S[k] != null ? S[k] : '{{' + k + '}}'; });
  renderCode(); renderDG(); checkNames();
  var def = isDef();
  ['#defBanner', '#defBanner2'].forEach(function (s) { var e = $(s); if (e) e.classList.toggle('hide', !def); });
  var lm = $('#labMini'); lm.classList.toggle('def', def);
  lm.innerHTML = '<div class="lm1"><span>🧪 Bancada ' + esc(S.XX) + '</span><span>' + (def ? '⚠️ exemplo' : '✏️ editar') + '</span></div><div class="lm2">' + esc(S.DOM) + ' · ' + esc(S.REDE) + '</div><div class="lm2">' + esc(S.SRV1) + ' · ' + esc(S.IP1) + '</div>';
  var ch = $('#labChip'); ch.classList.toggle('warn', def); ch.textContent = def ? '⚠️ Configure sua bancada' : '🧪 B' + S.XX + ' · ' + S.DOM;
  if (window.FIX) FIX.refresh();
}

/* ================= quiz final, flashcards e glossário =================
   Os dados e as telas vêm do componente comum fixacao.js (FIX): uma única fonte,
   gerada no build a partir das lições (common/fix_data*.py). */
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

/* ================= inicialização ================= */
/* ================= lições sob demanda =================
   Cada lição chega de licoes/<nome>.js (carregador comum) e é preparada só aqui:
   blocos de código, abas, quiz, tokens da bancada e diagramas — apenas dentro dela. */
function hydrate(v) {
  initCode(v); wrapTokens(v); initLessonTabs(v); initTabs(v); initMQ(v);
  $$('[data-tok]', v).forEach(function (el) { var k = el.getAttribute('data-tok'); el.textContent = S[k] != null ? S[k] : '{{' + k + '}}'; });
  renderCode(); renderDG(); searchText(v);
}

function init() {
  var th = LS.get('wsv2.theme', null);
  if (th) document.documentElement.setAttribute('data-theme', th);
  $('#themeBtn').addEventListener('click', function () {
    var n = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', n); LS.set('wsv2.theme', n);
  });
  $('#menuBtn').addEventListener('click', function () { $('#side').classList.toggle('open'); });
  VIEWS = $$('article.view');
  initCode();
  wrapTokens($('.app'));
  initLessonTabs(); initTabs(); initMQ();
  buildNav(); addPrevNext(); renderDone();
  initLab();
  update();
  initSearch();
  window.addEventListener('hashchange', function () { route(); if (window.FIX) FIX.refresh(); });
  route();
}
init();
window.LABAPI = { S: function () { return S; }, copyText: copyText, hl: hl, repl: repl, keep: keepInPlace, hydrate: hydrate };   // ponte para os componentes comuns (rnet.js)
})();
