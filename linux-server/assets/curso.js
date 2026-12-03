
(function () {
'use strict';
/* =====================================================================
   Linux Server na Prática — motor do curso
   © 2026 Prof. Daniel Santos · Grupo Iconne — CC BY-NC-SA 4.0
   ===================================================================== */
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
function toast(msg) { var t = $('#toast'); if (!t) return; t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('on'); }, 1900); }
function ifName(v, d) { v = String(v || '').trim(); return /^[a-zA-Z0-9._-]{1,15}$/.test(v) ? v : d; }
function ipOk(v, d) { v = String(v || '').trim(); return /^10\.0\.\d{1,3}\.\d{1,3}$/.test(v) ? v : d; }

/* ================= estado do laboratório ================= */
var DEF = { b: 31, n: 'daniel', s: 'santos', inat: 'enp0s3', ilan: 'enp0s8', n1: '10.0.2.4', n2: '10.0.2.5', tu: 'n', bk: '20:30' };
var TURNOS = { m: ['Manhã', '10:30'], t: ['Tarde', '15:30'], n: ['Noite', '20:30'] };
function okTime(v, d) { v = String(v || '').trim(); return /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : d; }
function okTurno(v) { return TURNOS[v] ? v : 'n'; }

function calc(lab) {
  var b = parseInt(lab.b, 10); if (!(b >= 1 && b <= 31)) b = 31;
  var n = slug(lab.n) || 'aluno', s = slug(lab.s) || 'sobrenome';
  var net = '192.168.' + b, h = n.slice(0, 9), XX = String(b).padStart(2, '0');
  var dom = n + '.' + s;
  var S = {
    X: String(b), XX: XX, NET: net, REDE: net + '.0/24', MASK: '255.255.255.0', PREFIX: '24', BC: net + '.255', GW: net + '.1',
    IP1: net + '.2', IP2: net + '.3', IP3: net + '.4', PRT: net + '.5', APIP: net + '.6', SWIP: net + '.7',
    D1: net + '.11', D2: net + '.254',
    NOME: n, SOBRENOME: s, NOMEC: cap(n) + ' ' + cap(s), DOM: dom, REALM: dom.toUpperCase(), DN: 'DC=' + n + ',DC=' + s,
    NB: (n + s).toUpperCase().slice(0, 15), H: h,
    SRV1: 'srv01-' + h, SRV2: 'srv02-' + h, SRV3: 'srv03-' + h, CLI1: 'fin01-' + h, CLI2: 'rh01-' + h,
    DIR1: 'dir01-' + h, COM1: 'com01-' + h, TI1: 'ti01-' + h, PRTN: 'prt01-' + h, APN: 'ap01-' + h, SWN: 'sw01-' + h,
    LAN: 'LAN-B' + XX, REV: b + '.168.192.in-addr.arpa', NATNET: 'Acesso Remoto SRV01', NATNET2: 'Acesso Remoto SRV02', NATCIDR: '10.0.2.0/24',
    IFNAT: ifName(lab.inat, 'enp0s3'), IFLAN: ifName(lab.ilan, 'enp0s8'),
    NATIP1: ipOk(lab.n1, '10.0.2.15'), NATIP2: ipOk(lab.n2, '10.0.2.15'), P1: '20000', P2: '20001',
    // acesso remoto: nome da VM = Rede NAT = regra · porta do PC (127.0.0.1) → IP do convidado : porta padrão
    VS1: 'SRV01', VS2: 'SRV02', VC1: 'FIN01', VC2: 'RH01',
    PSRV1: '20000', PSRV2: '20001', PCLI2: '20002', PCLI1: '20003', PBOOT1: '20010', PBOOT2: '20011',
    GPORT: '30000', GIP: ipOk(lab.n1, '10.0.2.15'), PWDEF: 'Mudar@2026',
    // L11 (srv03), L12 (DFS) e L15 (filial): 3º servidor da matriz e filial (rede própria, roteador, servidor único)
    VS3: 'SRV03', PSRV3: '20004', PBOOT3: '20012', NATNET3: 'Acesso Remoto SRV03', P3: '20004', NATIP3: '10.0.2.15',
    SRVF: 'srvfil01-' + h.slice(0, 6), VSF: 'SRVFIL01', PSRVF: '20005', PBOOTF: '20013', NATNETF: 'Acesso Remoto SRVFIL01', PF: '20005',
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
  S.FQDN1 = S.SRV1 + '.' + dom; S.FQDN2 = S.SRV2 + '.' + dom; S.FQDN4 = S.SRV4 + '.' + dom;
  S.SRV1U = S.SRV1.toUpperCase(); S.SRV2U = S.SRV2.toUpperCase(); S.CLI1U = S.CLI1.toUpperCase(); S.CLI2U = S.CLI2.toUpperCase();
  return S;
}
var LAB = Object.assign({}, DEF, LS.get('lx.lab', {}));
var S = calc(LAB);
var NAMES = LS.get('lx.names', {});
function isDef() { return S.X === '31' && S.NOME === 'daniel' && S.SOBRENOME === 'santos'; }
var TOK = /\{\{([A-Z0-9]+)\}\}/g;
function repl(t) { return String(t).replace(TOK, function (m, k) { return S[k] != null ? S[k] : m; }); }

/* ================= escolhas do aluno: distro e rota de DNS =================
   A distro pode ser trocada (com confirmação). A rota de DNS, depois de
   confirmada na L1, fica TRAVADA: as lições seguintes só mostram a rota dela.
   O servidor tem a mesma trava em /etc/lab/lab.env (DNS_BACKEND).           */
var CH = Object.assign({ so: null, dns: null, dnsAt: null }, LS.get('lx.ch', {}));
var SO_NOME = { ubuntu: 'Ubuntu Server 26.04 LTS', rocky: 'Rocky Linux 10.3' };
var SO_CURTO = { ubuntu: '🟠 Ubuntu 26.04', rocky: '🟢 Rocky 10.3' };
var DNS_NOME = { interno: 'DNS interno do Samba (SAMBA_INTERNAL)', bind: 'BIND9 com DLZ (BIND9_DLZ)' };
var DNS_CURTO = { interno: 'DNS interno', bind: 'BIND9' };
function saveCH() { LS.set('lx.ch', CH); applyCH(); renderDG(); }
function applyCH() {
  var r = document.documentElement;
  r.setAttribute('data-so', CH.so || 'none');
  r.setAttribute('data-dns', CH.dns || 'none');
  $$('[data-so-tag]').forEach(function (e) { e.textContent = CH.so ? SO_NOME[CH.so] : 'ainda não escolhida'; });
  $$('[data-dns-tag]').forEach(function (e) { e.textContent = CH.dns ? DNS_NOME[CH.dns] : 'ainda não escolhida'; });
  $$('[data-dns-at]').forEach(function (e) { e.textContent = CH.dnsAt ? new Date(CH.dnsAt).toLocaleString('pt-BR') : '—'; });
  $$('[data-set-so]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-set-so') === CH.so); });
  var c = $('#soChip');
  if (c) { c.textContent = CH.so ? SO_CURTO[CH.so] : '🐧 Escolha a distro'; c.classList.toggle('warn', !CH.so); }
  var d = $('#dnsChip');
  if (d) { d.textContent = CH.dns ? '🔒 ' + DNS_CURTO[CH.dns] : '🧭 DNS: escolha na L1'; d.classList.toggle('warn', !CH.dns); }
  $$('.dnslock').forEach(function (e) { e.classList.toggle('hide', !CH.dns); });
  $$('.dnsfree').forEach(function (e) { e.classList.toggle('hide', !!CH.dns); });
  renderLessonScripts();
}
function initChoices() {
  $$('[data-set-so]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-set-so');
      if (CH.so && CH.so !== v && !b._armed) {
        $$('[data-set-so]').forEach(function (x) { x._armed = false; });
        b._armed = true; toast('Clique de novo para confirmar a troca para ' + SO_NOME[v]); return;
      }
      $$('[data-set-so]').forEach(function (x) { x._armed = false; });
      // a página inteira muda de conteúdo: o seletor fica no mesmo lugar da tela
      keepInPlace(b, function () { CH.so = v; saveCH(); });
      toast('Distro: ' + SO_NOME[v]);
    });
  });
  // rota de DNS: escolher → confirmar (dois passos) → travar
  $$('[data-pick-dns]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (CH.dns) { toast('🔒 Rota já travada: ' + DNS_CURTO[CH.dns]); return; }
      var v = b.getAttribute('data-pick-dns'), box = $('#dnsConfirm');
      box.setAttribute('data-v', v); box.classList.remove('hide');
      $('#dnsConfirmName').textContent = DNS_NOME[v];
      $('#dnsConfirmChk').checked = false; $('#dnsConfirmGo').disabled = true;
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
  var chk = $('#dnsConfirmChk'), go = $('#dnsConfirmGo'), cancel = $('#dnsConfirmCancel');
  if (chk) chk.addEventListener('change', function () { go.disabled = !chk.checked; });
  if (go) go.addEventListener('click', function () {
    var v = $('#dnsConfirm').getAttribute('data-v'); if (!v || !chk.checked) return;
    CH.dns = v; CH.dnsAt = new Date().toISOString(); saveCH(); $('#dnsConfirm').classList.add('hide');
    toast('🔒 Rota travada: ' + DNS_CURTO[v]);
  });
  if (cancel) cancel.addEventListener('click', function () { $('#dnsConfirm').classList.add('hide'); });
  // destravar exige digitar a palavra: evita troca por clique errado
  var un = $('#dnsUnlockGo'), ui = $('#dnsUnlockTxt');
  if (un) un.addEventListener('click', function () {
    if ((ui.value || '').trim().toUpperCase() !== 'REPROVISIONAR') { toast('Digite REPROVISIONAR para destravar'); ui.focus(); return; }
    CH.dns = null; CH.dnsAt = null; ui.value = ''; saveCH(); toast('Rota destravada — refaça a L1 desde a Etapa 1');
  });
}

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

/* ================= realce de sintaxe ================= */
var KW_PS = { 'foreach': 1, 'if': 1, 'else': 1, 'elseif': 1, 'function': 1, 'in': 1, 'return': 1, 'try': 1, 'catch': 1, 'finally': 1, 'param': 1, 'while': 1, 'switch': 1, 'for': 1, 'do': 1, 'until': 1, 'break': 1, 'continue': 1, 'throw': 1 };
var KW_SH = { 'if': 1, 'then': 1, 'else': 1, 'elif': 1, 'fi': 1, 'for': 1, 'while': 1, 'until': 1, 'do': 1, 'done': 1, 'case': 1, 'esac': 1, 'in': 1, 'function': 1, 'return': 1, 'local': 1, 'exit': 1, 'select': 1, 'break': 1, 'continue': 1 };
var CMDPOS_AFTER = { 'then': 1, 'do': 1, 'else': 1, 'elif': 1, 'if': 1, 'while': 1, 'until': 1, 'sudo': 1, 'time': 1, 'exec': 1, 'xargs': 1 };
function sp(c, t) { return '<span class="h-' + c + '">' + esc(t) + '</span>'; }
function sentinel(raw) { return String(raw).replace(TOK, function (m, k) { return S[k] != null ? '\u0001' + k + '\u0002' : m; }); }
function unsentinel(o) { return o.replace(/\u0001([A-Z0-9]+)\u0002/g, function (mm, k) { return '<span class="tv">' + esc(S[k]) + '</span>'; }); }
function hlPS(src) {
  var o = '', i = 0, n = src.length, c, j, m, prev;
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
    if (c === '$') { m = /^\$(\{[^}]*\}|[A-Za-z_]\w*(:[A-Za-z_]\w*)?|[_?^$])?/.exec(src.slice(i, i + 80)); var tv = m && m[0] ? m[0] : '$'; o += sp('v', tv); i += tv.length; continue; }
    if (c === '-' && /[A-Za-z]/.test(src.charAt(i + 1)) && /[\s(,|]/.test(prev)) { m = /^-[A-Za-z]\w*/.exec(src.slice(i, i + 60)); o += sp('p', m[0]); i += m[0].length; continue; }
    if (/[A-Za-z_]/.test(c) && !/[\w.\-\\\/:]/.test(prev)) {
      m = /^[A-Za-z_]\w*(?:-[A-Za-z]\w*)*/.exec(src.slice(i, i + 90)); var wd = m[0];
      if (/^[A-Z][a-z]+-[A-Z]/.test(wd)) o += sp('f', wd); else if (KW_PS[wd]) o += sp('k', wd); else o += esc(wd);
      i += wd.length; continue;
    }
    o += esc(c); i++;
  }
  return o;
}
function hlSH(src) {
  var o = '', i = 0, n = src.length, c, j, m, prev, cmd = true;
  while (i < n) {
    c = src.charAt(i); prev = i > 0 ? src.charAt(i - 1) : '\n';
    if (c === '\u0001') { j = src.indexOf('\u0002', i); if (j < 0) j = n - 1; o += src.slice(i, j + 1); i = j + 1; cmd = false; continue; }
    if (c === '\n') { o += c; i++; cmd = true; continue; }
    if (c === '#' && /[\s;(]/.test(prev)) { j = src.indexOf('\n', i); if (j < 0) j = n; o += sp('c', src.slice(i, j)); i = j; continue; }
    if (c === '"') {
      j = i + 1; while (j < n && src.charAt(j) !== '"') { if (src.charAt(j) === '\\') j++; j++; }
      o += sp('s', src.slice(i, j + 1)); i = j + 1; cmd = false; continue;
    }
    if (c === "'") { j = src.indexOf("'", i + 1); if (j < 0) j = n - 1; o += sp('s', src.slice(i, j + 1)); i = j + 1; cmd = false; continue; }
    if (c === '$') { m = /^\$(\{[^}]*\}|\(|[A-Za-z_]\w*|[0-9#?@*$!-])?/.exec(src.slice(i, i + 80)); var tv = m && m[0] ? m[0] : '$'; o += sp('v', tv); i += tv.length; if (tv === '$(') cmd = true; continue; }
    if (c === ';' || c === '|' || c === '&' || c === '(' || c === '{' || c === '`') { o += esc(c); i++; cmd = true; continue; }
    if (c === '-' && /[\s=]/.test(prev) && (m = /^--?[A-Za-z][\w-]*/.exec(src.slice(i, i + 60)))) { o += sp('p', m[0]); i += m[0].length; cmd = false; continue; }
    if (/[A-Za-z_.\/]/.test(c) && /[\s;|&(`{]/.test(prev) || (i === 0 && /[A-Za-z_.\/]/.test(c))) {
      m = /^[A-Za-z_.\/][\w.\/+-]*/.exec(src.slice(i, i + 120)); var wd = m[0];
      if (src.charAt(i + wd.length) === '=' && /^[A-Za-z_]\w*$/.test(wd) && cmd) { o += sp('v', wd); i += wd.length; continue; }
      if (KW_SH[wd]) { o += sp('k', wd); i += wd.length; cmd = !!CMDPOS_AFTER[wd]; continue; }
      if (cmd) { o += sp('f', wd); i += wd.length; cmd = !!CMDPOS_AFTER[wd]; continue; }
      o += esc(wd); i += wd.length; continue;
    }
    if (!/\s/.test(c)) cmd = false;
    o += esc(c); i++;
  }
  return o;
}
function hlConf(src) {
  return src.split('\n').map(function (L) {
    var m = /^(\s*)(#|;|\/\/)(.*)$/.exec(L); if (m) return esc(m[1]) + sp('c', m[2] + m[3]);
    var k = /^(\s*)(\[[^\]]+\])(.*)$/.exec(L); if (k) return esc(k[1]) + sp('f', k[2]) + esc(k[3]);
    var kv = /^(\s*)("?[A-Za-z0-9_.\- ]+"?)(\s*[:=]\s*)(.*)$/.exec(L);
    if (kv) return esc(kv[1]) + sp('p', kv[2]) + esc(kv[3]) + kv[4].replace(/("[^"]*")|([^"]+)/g, function (a, q, r) { return q ? sp('s', q) : esc(r); });
    return esc(L).replace(/(&quot;[^&]*&quot;)/g, '<span class="h-s">$1</span>');
  }).join('\n');
}
function hl(raw, lang) {
  var src = sentinel(raw), o;
  if (lang === 'plain') o = esc(src);
  else if (lang === 'ps') o = hlPS(src);
  else if (lang === 'conf') o = hlConf(src);
  else o = hlSH(src);
  return unsentinel(o);
}

/* ================= blocos de código ================= */
var CODES = [];
function copyText(text, btn) {
  var orig = btn._orig || (btn._orig = btn.textContent);
  function done(ok) { btn.textContent = ok ? 'Copiado ✓' : 'Selecione e copie'; setTimeout(function () { btn.textContent = orig; }, 1600); }
  function fallback() {
    try {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      var ok = document.execCommand('copy'); document.body.removeChild(ta); done(ok);
    } catch (e) { done(false); }
  }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { done(true); }).catch(fallback); return; }
  } catch (e) { /* segue para o fallback */ }
  fallback();
}
var VIS_CLS = ['ub', 'rk', 'dint', 'dbind', 'run'];
function viewsIn(root) { root = root || document; return root.matches && root.matches('article.view') ? [root] : $$('article.view', root); }
function initCode(root) {
  $$('pre', root).forEach(function (pre) {
    if (pre.parentElement && pre.parentElement.classList.contains('cb')) return;   // já preparado
    var code = pre.querySelector('code') || pre;
    var raw = code.textContent.replace(/^\n/, '').replace(/\s+$/, '');
    var cl = (code.className + ' ' + pre.className);
    var lang = /\bplain\b/.test(cl) ? 'plain' : /\bps\b/.test(cl) ? 'ps' : /\bconf\b/.test(cl) ? 'conf' : 'sh';
    var lbl = pre.getAttribute('data-l') || (lang === 'ps' ? 'PowerShell' : lang === 'sh' ? 'Bash' : 'Texto');
    var box = document.createElement('div'); box.className = 'cb cb-' + lang;
    VIS_CLS.forEach(function (k) { if (pre.classList.contains(k)) box.classList.add(k); });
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
    CODES.push({ code: code, raw: raw, lang: lang, lbl: lbl, ls: ls, box: box });
  });
}
function renderCode() { CODES.forEach(function (c) { c.code.innerHTML = hl(c.raw, c.lang); c.ls.textContent = repl(c.lbl); }); }
/* bloco visível = combina com a distro e a rota escolhidas */
function visivel(el) {
  var so = CH.so, dns = CH.dns;
  for (var e = el; e && e !== document.body; e = e.parentElement) {
    if (e.classList.contains('ub') && so && so !== 'ubuntu') return false;
    if (e.classList.contains('rk') && so && so !== 'rocky') return false;
    if (e.classList.contains('dint') && dns !== 'interno') return false;
    if (e.classList.contains('dbind') && dns !== 'bind') return false;
    var k = e.classList.contains('pane') ? e.getAttribute('data-k') : null;
    if (k && /^srv[12]$/.test(k) && k !== PREF.srv) return false;
  }
  return true;
}
/* "📦 Script da lição": junta, em ordem, os blocos de servidor da lição que valem
   para a distro e a rota do aluno — para rodar com  bash Lx.sh  ou guardar.     */
function lessonScript(v) {
  var lista = CODES.filter(function (c) { return c.box.classList.contains('run') && v.contains(c.box) && visivel(c.box); });
  var cab = '#!/usr/bin/env bash\n# ' + v.getAttribute('data-n') + ' — ' + v.getAttribute('data-nav') + '\n# Linux Server na Prática · © 2026 Prof. Daniel Santos · Grupo Iconne · CC BY-NC-SA 4.0\n' +
    '# Distro: ' + (CH.so ? SO_NOME[CH.so] : 'não escolhida') + ' · Rota DNS: ' + (CH.dns ? DNS_NOME[CH.dns] : 'não escolhida') + '\n' +
    '# Bancada ' + S.XX + ' · ' + S.DOM + ' · gerado em ' + new Date().toLocaleString('pt-BR') + '\n' +
    '# Cada etapa roda num subshell ( … ): se uma pré-checagem falhar, a etapa para e o script segue para a próxima.\n' +
    '# Recomendado: rode etapa por etapa pela página. Este arquivo serve de registro e para refazer o laboratório.\n';
  return { n: lista.length, txt: cab + lista.map(function (c) { return '\n# ' + repl(c.lbl) + '\n' + repl(c.raw) + '\n'; }).join('') };
}
function renderLessonScripts() {
  $$('.lscript').forEach(function (d) {
    var v = d.closest('article.view'); if (!v || !CODES.length) return;
    var r = lessonScript(v), b = $('.lsb', d), i = $('.lsi', d);
    if (i) i.textContent = r.n ? r.n + ' etapa(s) · ' + (CH.so ? SO_CURTO[CH.so] : 'distro?') + (v.hasAttribute('data-dnsdep') ? ' · ' + (CH.dns ? DNS_CURTO[CH.dns] : 'rota DNS?') : '') : 'Escolha a distro (e a rota de DNS na L1) para gerar o script.';
    var off = !r.n || !CH.so || (v.hasAttribute('data-dnsdep') && !CH.dns);
    if (b) b.disabled = off;
    var c = $('.lsc', d); if (c) c.disabled = off;
  });
}
var LS_DL = null, LS_HOSTED = null;
function initLessonScripts(root) {
  $$('.lscript .lsc', root).forEach(function (b) {
    if (b._on) return; b._on = 1;
    b.addEventListener('click', function () {
      var v = b.closest('article.view'), go = function () { copyText(lessonScript(v).txt, b); };
      if (v.querySelector('pre[data-confirm]') && window.RNET) RNET.confirmBatch(go); else go();
    });
  });
  /* Fora do visualizador (arquivo local) baixa por <a download>. Dentro do artefato publicado
     o download só existe pela capacidade "downloads"; sem ela, o botão some e fica o Copiar. */
  if (LS_HOSTED === null) {
    LS_HOSTED = false;
    try { LS_HOSTED = window.self !== window.top && location.protocol !== 'file:'; } catch (e) { LS_HOSTED = true; }
    if (LS_HOSTED && window.claude && typeof window.claude.use === 'function') {
      window.claude.use('downloads').then(function (d) {
        LS_DL = d; if (d) $$('.lscript .lsb').forEach(function (b) { b.hidden = false; });
      }).catch(function () {});
    }
  }
  $$('.lscript .lsb', root).forEach(function (b) {
    if (b._on) return; b._on = 1;
    if (LS_HOSTED && !LS_DL) b.hidden = true;
    b.addEventListener('click', function () {
      var v0 = b.closest('article.view');
      if (v0.querySelector('pre[data-confirm]') && window.RNET && !RNET.confirmBatch.ok) { RNET.confirmBatch(function () { b.click(); }); return; }
      var v = v0, r = lessonScript(v);
      var nome = (v.getAttribute('data-n') || 'licao') + '-' + (CH.so || 'distro') + (v.hasAttribute('data-dnsdep') && CH.dns ? '-' + CH.dns : '') + '.sh';
      if (LS_DL) {
        LS_DL.save({ filename: nome, data: r.txt }).then(function () { toast('📦 ' + nome + ' salvo'); })
          .catch(function () { toast('Download não autorizado — use 📋 Copiar'); });
        return;
      }
      var blob = new Blob([r.txt], { type: 'text/x-shellscript' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = nome;
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      toast('📦 ' + nome + ' baixado');
    });
  });
}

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
      ['ub', 'rk', 'dint', 'dbind'].forEach(function (k) { if (s.classList.contains(k)) b.classList.add(k); });
      b.addEventListener('click', function () { showLT(v, i, true); }); bar.appendChild(b); btns.push(b);
      if (i < secs.length - 1) {
        var nx = document.createElement('div'); nx.className = 'ltnext';
        var nb = document.createElement('button'); nb.type = 'button'; nb.className = 'btn pri';
        nb.textContent = 'Próxima aba: ' + secs[i + 1].getAttribute('data-t') + ' →';
        nb.addEventListener('click', function () {
          var k = i + 1; while (k < secs.length - 1 && getComputedStyle(btns[k]).display === 'none') k++;
          showLT(v, k, true);
        });
        nx.appendChild(nb); s.appendChild(nx);
      }
    });
    secs[0].parentNode.insertBefore(bar, secs[0]);
    v._lt = { bar: bar, secs: secs, btns: btns, cur: 0 };
    showLT(v, 0, false);
  });
}
/* abas internas: "ssh" (PuTTY × PowerShell) e "srv" (srv01 × srv02) são preferências globais */
var PREF = LS.get('lx.pref', { ssh: 'putty', srv: 'srv1', vb: 'cli' });
function grupoDe(k) { return /^(putty|pwsh)$/.test(k) ? 'ssh' : /^srv[12]$/.test(k) ? 'srv' : /^(cli|gui)$/.test(k) ? 'vb' : null; }
function selTab(t, i) { t._p.forEach(function (p, j) { p.classList.toggle('on', j === i); }); t._b.forEach(function (b, j) { b.classList.toggle('on', j === i); }); t._cur = i; }
function applyPref() {
  $$('.tabs').forEach(function (t) {
    if (!t._p) return;
    var i = -1;
    t._p.forEach(function (p, j) { var k = p.getAttribute('data-k'), g = grupoDe(k); if (i < 0 && g && PREF[g] === k) i = j; });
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
        var k = p.getAttribute('data-k'), g = grupoDe(k);
        // a barra clicada fica no mesmo lugar da tela, mesmo que grupos acima mudem de altura
        keepInPlace(bar, function () { if (g) { PREF[g] = k; LS.set('lx.pref', PREF); applyPref(); } else selTab(t, i); });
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
var VIEWS = [], DONE = LS.get('lx.done', {});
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
    b.addEventListener('click', function () { var h = v.getAttribute('data-h'); DONE[h] = !DONE[h]; LS.set('lx.done', DONE); renderDone(); if (DONE[h]) toast('✓ Marcada como concluída'); });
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
  document.title = v.getAttribute('data-nav') + ' · Linux Server na Prática';
  if (v._lt) showLT(v, 0, false);
  try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { try { window.scrollTo(0, 0); } catch (e2) { } }
  document.documentElement.scrollTop = 0; document.body.scrollTop = 0;
  $('#side').classList.remove('open');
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
  var F = { b: $('#inB'), n: $('#inN'), s: $('#inS'), inat: $('#inNat'), ilan: $('#inLan'), n1: $('#inN1'), n2: $('#inN2'), tu: $('#inTu'), bk: $('#inBk') };
  Object.keys(F).forEach(function (k) { if (F[k]) F[k].value = LAB[k]; });
  function on() {
    var b = parseInt(F.b.value, 10), err = [];
    if (!(b >= 1 && b <= 31)) err.push('A bancada vai de 1 a 31 (31 = professor).');
    if (!slug(F.n.value)) err.push('Informe o nome.');
    if (!slug(F.s.value)) err.push('Informe o sobrenome.');
    if (F.inat && F.inat.value && ifName(F.inat.value, '') === '') err.push('Nome de placa inválido.');
    if (F.n1 && F.n1.value && ipOk(F.n1.value, '') === '') err.push('O IP NAT deve ser 10.0.x.x.');
    if (F.bk && !okTime(F.bk.value, '')) err.push('Horário do backup no formato HH:MM.');
    $('#labErr').textContent = err.join(' ');
    if (err.length) return;
    LAB = { b: b, n: F.n.value, s: F.s.value, inat: F.inat ? F.inat.value : DEF.inat, ilan: F.ilan ? F.ilan.value : DEF.ilan, n1: F.n1 ? F.n1.value : DEF.n1, n2: F.n2 ? F.n2.value : DEF.n2, tu: F.tu ? F.tu.value : DEF.tu, bk: F.bk ? F.bk.value : DEF.bk };
    LS.set('lx.lab', LAB); S = calc(LAB); update();
  }
  Object.keys(F).forEach(function (k) { if (F[k]) F[k].addEventListener('input', on); });
  // trocar o turno sugere um horário dentro da aula
  if (F.tu) F.tu.addEventListener('change', function () { F.bk.value = TURNOS[F.tu.value][1]; on(); });
  $('#labReset').addEventListener('click', function () {
    LAB = Object.assign({}, DEF); Object.keys(F).forEach(function (k) { if (F[k]) F[k].value = LAB[k]; });
    LS.set('lx.lab', LAB); S = calc(LAB); $('#labErr').textContent = ''; update(); toast('Valores do professor restaurados');
  });
  $$('#nameTbl input').forEach(function (inp) {
    inp.value = NAMES[inp.getAttribute('data-k')] || '';
    inp.setAttribute('spellcheck', 'false'); inp.setAttribute('autocomplete', 'off');
    inp.addEventListener('input', function () { NAMES[inp.getAttribute('data-k')] = inp.value.trim(); LS.set('lx.names', NAMES); checkNames(); });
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
  renderLessonScripts();
  if (PERM.render) PERM.render();
}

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
function seq(cols, msgs, title, W) {
  var top = 78, rowH = 56, H = top + msgs.length * rowH + 24, s = '';
  cols.forEach(function (c) { s += box(c.x - 120, 12, 240, 52, c.cls, c.t1, c.t2); s += '<line x1="' + c.x + '" y1="64" x2="' + c.x + '" y2="' + (H - 10) + '" class="ln dsh"/>'; });
  msgs.forEach(function (m, i) {
    var y = top + 26 + i * rowH, x1 = cols[m.f].x, x2 = cols[m.t].x, dir = x2 > x1 ? 1 : -1, mx = (x1 + x2) / 2;
    s += ln('M' + x1 + ' ' + y + ' L' + (x2 - dir * 3) + ' ' + y, m.cls || 'ac', true);
    s += tx(mx, y - 9, (i + 1) + '. ' + m.l, 'lbl');
    if (m.s) s += tx(mx, y + 17, m.s, 'lbl2');
    s += seqPk('M' + x1 + ' ' + y + ' L' + x2 + ' ' + y, i, msgs.length, msgs.length * 1.7, m.pc);
  });
  return svg(W || 960, H, s, title);
}
function curve(ax, ay, bx, by) { var mx = (ax + bx) / 2; return 'M' + ax + ' ' + ay + ' C' + mx + ' ' + ay + ' ' + mx + ' ' + by + ' ' + bx + ' ' + by; }
function soLbl() { return CH.so === 'rocky' ? 'Rocky 10.3' : CH.so === 'ubuntu' ? 'Ubuntu 26.04' : 'Ubuntu ou Rocky'; }
function dnsLbl() { return CH.dns === 'bind' ? 'BIND9 + DLZ' : CH.dns === 'interno' ? 'DNS interno' : 'DNS (rota da L1)'; }

var DG = {};
DG.topologia = function (S) {
  var s = '';
  s += box(330, 10, 300, 62, 'cy', '🪟 Seu PC (hospedeiro)', 'PuTTY · PowerShell (ssh)', '127.0.0.1:' + S.P1 + ' · :' + S.P2);
  s += ln('M480 72 V100', 'ac', true);
  s += '<rect class="bx cy" x="40" y="100" width="880" height="54" rx="12"/>' + tx(480, 122, '🌐 Redes NAT “Acesso Remoto ' + S.VS1 + '” e “… ' + S.VS2 + '” (uma por VM) · ' + S.NATCIDR + ' · gateway 10.0.2.1', 't1') + tx(480, 142, 'redirecionamento: 127.0.0.1:' + S.P1 + ' → ' + S.NATIP1 + ':' + S.GPORT + ' · 127.0.0.1:' + S.P2 + ' → ' + S.NATIP2 + ':' + S.GPORT + ' · saída para a internet', 'lbl2');
  s += ln('M185 154 V200', 'ac') + ln('M480 154 V200', 'ac dsh');
  s += box(60, 200, 250, 104, 'srv', '🐧 ' + S.SRV1, S.IFNAT + ' ' + S.NATIP1 + ' (NAT)', S.IFLAN + ' ' + S.IP1 + ' (LAN)');
  s += tx(185, 296, 'Samba AD DC · ' + dnsLbl() + ' · Kea', 'lbl2');
  s += box(355, 200, 250, 104, 'srv dash', '🐧 ' + S.SRV2, S.IFNAT + ' ' + S.NATIP2 + ' (NAT)', S.IFLAN + ' ' + S.IP2 + ' (LAN)');
  s += tx(480, 296, '2º DC — atividade FSMO (L10)', 'lbl2');
  s += box(650, 200, 250, 104, 'ghost', '🧱 Gateway ' + S.GW, 'reservado — futuro firewall', 'sem uso no laboratório');
  s += ln('M185 304 V352', 'ok') + ln('M480 304 V352', 'ok dsh') + ln('M775 304 V352', 'dsh');
  s += '<rect class="bx net" x="40" y="352" width="880" height="44" rx="12"/>' + tx(480, 379, '🔀 Rede Interna “' + S.LAN + '” · ' + S.REDE + ' · switch virtual isolado', 't1');
  s += ln('M305 396 V440', 'ok') + ln('M655 396 V440', 'ok');
  s += box(170, 440, 270, 84, 'cli', '💻 ' + S.CLI1, 'Windows 10/11 · Financeiro', 'DHCP (Kea) ' + S.D1 + ' – ' + S.D2);
  s += box(520, 440, 270, 84, 'cli', '💻 ' + S.CLI2, 'Windows 10/11 · RH', 'DHCP (Kea) ' + S.D1 + ' – ' + S.D2);
  s += pk('M480 72 V127 H185 V200', 3, 0, '') + pk('M305 440 V374 H185 V304', 3.4, -1, 'ok') + pk('M185 304 V374 H655 V440', 3.4, -2, 'v');
  s += tx(480, 548, '━ SSH do seu PC (port forwarding)   ━ LAN do domínio (Rede Interna)   ┅ futuro/reservado', 'lbl2');
  return svg(960, 562, s, 'Topologia do laboratório Linux');
};
DG.equiv = function (S) {
  var R = [
    ['🏛️ AD DS', '🏛️ Samba AD DC', 'samba-tool domain'],
    ['🧭 DNS Server', '🧭 DNS interno do Samba · ou BIND9', 'samba-tool dns · named'],
    ['📡 DHCP Server', '📡 Kea DHCPv4', '/etc/kea/kea-dhcp4.conf'],
    ['📜 GPMC / GPO', '📜 samba-tool gpo', 'SYSVOL igual ao Windows'],
    ['🔐 NTFS + SMB', '🔐 ACL POSIX + NT ACL (xattr) + Samba', 'smbcacls · getfacl'],
    ['🕐 W32Time', '🕐 chrony + ntp_signd', 'chronyc tracking'],
    ['🧱 Firewall do Windows', '🧱 nftables (ufw / firewalld)', 'ufw · firewall-cmd'],
    ['💾 Windows Server Backup', '💾 samba-tool domain backup', '+ timer do systemd'],
    ['📋 Visualizador de Eventos', '📋 journald', 'journalctl -u …'],
    ['🖥️ RDP / Server Manager', '⌨️ SSH + terminal', 'PuTTY · ssh do PowerShell']
  ], s = '', y0 = 46;
  s += tx(190, 26, 'Windows Server', 't1') + tx(770, 26, 'Linux (' + soLbl() + ')', 't1') + tx(480, 26, 'mesmo papel, mesmo protocolo', 'lbl2');
  R.forEach(function (r, i) {
    var y = y0 + i * 44;
    s += box(40, y, 300, 36, 'srv', r[0]);
    s += box(560, y, 360, 36, 'cli', r[1]);
    s += tx(450, y + 14, r[2], 'lbl2');
    s += ln('M340 ' + (y + 18) + ' H556', 'flow ac', true);
  });
  s += pk('M340 ' + (y0 + 18) + ' H560', 1.6, 0, '') + pk('M340 ' + (y0 + 18 + 44 * 4) + ' H560', 1.6, -0.8, 'ok') + pk('M340 ' + (y0 + 18 + 44 * 8) + ' H560', 1.6, -0.4, 'v');
  s += tx(480, y0 + R.length * 44 + 18, 'Os clientes Windows não sabem que o DC é Linux: falam LDAP, Kerberos, DNS, DHCP e SMB — protocolos abertos e documentados.', 'lbl2');
  return svg(960, y0 + R.length * 44 + 34, s, 'Equivalência entre serviços Windows e Linux');
};
DG.samba = function (S) {
  var s = '';
  s += '<rect class="bx srv" x="250" y="20" width="460" height="330" rx="18"/>' + tx(480, 46, '🏛️ processo “samba” — ' + S.SRV1, 't1') + tx(480, 64, (CH.so === 'rocky' ? 'serviço systemd: samba' : CH.so === 'ubuntu' ? 'serviço systemd: samba-ad-dc' : 'serviço: samba-ad-dc (Ubuntu) · samba (Rocky)'), 'lbl2');
  var M = [['📒 ldap', '389/636 · 3268 GC'], ['🎫 kdc', 'Kerberos 88 · kpasswd 464'], ['🧭 dns', CH.dns === 'bind' ? 'desligado (named responde)' : '53 udp/tcp'], ['📁 s3fs → smbd', 'SMB 445 · SYSVOL'], ['🔌 rpc', '135 + 49152-65535'], ['🔁 drepl · kcc', 'replicação entre DCs'], ['🕐 ntp_signd', 'assina a hora p/ Windows'], ['👥 winbindd', 'SID ⇄ UID/GID']];
  M.forEach(function (m, i) {
    var col = i % 2, row = Math.floor(i / 2), x = 270 + col * 222, y = 80 + row * 66;
    s += box(x, y, 206, 54, (m[0].indexOf('dns') >= 0 && CH.dns === 'bind') ? 'ghost' : 'net', m[0], m[1]);
  });
  s += box(20, 70, 200, 66, 'gpo', '🗄️ sam.ldb', '/var/lib/samba/private', 'o "NTDS.dit" do Samba');
  s += box(20, 160, 200, 66, 'gpo', '📂 sysvol', '/var/lib/samba/sysvol', 'GPOs e scripts');
  s += box(20, 250, 200, 66, 'gpo', '⚙️ smb.conf', '/etc/samba/smb.conf', 'papel, interfaces, opções');
  s += ln('M220 103 H268', 'wr', true) + ln('M220 193 H268', 'wr', true) + ln('M220 283 H268', 'wr', true);
  s += box(740, 70, 200, 66, CH.dns === 'interno' ? 'ghost' : 'cy', '🧭 named (BIND9)', 'só na rota BIND9', 'lê o AD pelo DLZ');
  s += box(740, 160, 200, 66, 'cy', '🕐 chronyd', 'servidor de hora', 'socket ntp_signd');
  s += box(740, 250, 200, 66, 'cy', '📡 Kea DHCP', 'entrega IP aos PCs', 'opção 6 → ' + S.IP1);
  s += ln('M738 103 H712', 'dsh', true) + ln('M738 193 H712', 'dsh', true);
  s += pk('M220 103 H268', 1.4, 0, 'wr') + pk('M738 193 H712', 1.6, -0.5, 'ok');
  return svg(960, 370, s, 'Componentes de um Samba AD DC');
};
DG.dnsRotas = function (S) {
  var s = '', bind = CH.dns === 'bind', intr = CH.dns === 'interno';
  s += box(20, 120, 180, 70, 'cli', '💻 ' + S.CLI1, 'pergunta na porta 53');
  s += '<rect class="bx ' + (bind ? 'ghost' : 'srv') + '" x="260" y="20" width="440" height="120" rx="16"/>' + tx(480, 44, '🅰️ SAMBA_INTERNAL — o próprio samba responde', 't1');
  s += box(280, 60, 180, 64, 'net', '🧭 samba (dns)', 'porta 53') + box(500, 60, 180, 64, 'gpo', '🗄️ sam.ldb', 'zonas no AD');
  s += ln('M460 92 H498', 'wr', true);
  s += '<rect class="bx ' + (intr ? 'ghost' : 'srv') + '" x="260" y="170" width="440" height="120" rx="16"/>' + tx(480, 194, '🅱️ BIND9_DLZ — o named responde e lê o AD', 't1');
  s += box(280, 210, 120, 64, 'cy', '🧭 named', 'porta 53') + box(420, 210, 120, 64, 'net', '🔌 DLZ', 'dlz_bind9_18.so') + box(560, 210, 120, 64, 'gpo', '🗄️ sam.ldb', 'mesmas zonas');
  s += ln('M400 242 H418', 'wr', true) + ln('M540 242 H558', 'wr', true);
  s += ln('M200 140 C230 140 230 92 278 92', intr ? 'ac flow' : 'dsh', true) + ln('M200 170 C230 170 230 242 278 242', bind ? 'ac flow' : 'dsh', true);
  s += box(760, 120, 180, 70, 'ghost', '☁️ Internet', 'encaminhadores');
  s += ln('M700 80 C730 80 730 140 758 140', intr || !CH.dns ? 'cy' : 'dsh', true) + ln('M700 230 C730 230 730 170 758 170', bind || !CH.dns ? 'cy' : 'dsh', true);
  if (!bind) s += pk('M200 140 C230 140 230 92 278 92 H500', 2.4, 0, '');
  if (!intr) s += pk('M200 170 C230 170 230 242 278 242 H560', 2.4, -1.2, 'v');
  s += tx(480, 318, CH.dns ? '🔒 Sua rota: ' + DNS_NOME[CH.dns] + ' — a outra aparece apagada' : 'Os registros moram SEMPRE no AD. A rota muda só quem responde na porta 53.', 'lbl2');
  return svg(960, 332, s, 'Duas rotas de DNS para o Samba AD DC');
};
DG.dnsFluxo = function (S) {
  return seq([
    { x: 130, cls: 'cli', t1: '💻 ' + S.CLI1, t2: 'cliente do domínio' },
    { x: 480, cls: 'srv', t1: '🧭 ' + dnsLbl(), t2: S.SRV1 + ' · ' + S.IP1 },
    { x: 830, cls: 'srv', t1: '🏛️ Samba — LDAP/Kerberos', t2: S.SRV1 }
  ], [
    { f: 0, t: 1, l: 'SRV? _ldap._tcp.dc._msdcs', s: '…' + S.DOM },
    { f: 1, t: 0, l: S.SRV1 + ' porta 389', s: 'prioridade 0 · peso 100', cls: 'ok', pc: 'ok' },
    { f: 0, t: 1, l: 'A? ' + S.FQDN1, s: 'nome completo do DC' },
    { f: 1, t: 0, l: S.IP1, s: 'registro A criado no provisionamento', cls: 'ok', pc: 'ok' },
    { f: 0, t: 2, l: 'CLDAP 389/udp — “ping” do localizador', s: 'confirma o DC e descobre o site', pc: 'v', cls: 'v' },
    { f: 0, t: 2, l: 'Kerberos 88 — AS-REQ (usuário + hora)', s: 'relógio fora de ±5 min = falha (chrony!)', pc: 'v', cls: 'v' },
    { f: 2, t: 0, l: 'TGT emitido ✔ — logon concluído', s: 'depois: tíquetes de serviço (SMB, LDAP…)', cls: 'ok', pc: 'ok' },
    { f: 0, t: 1, l: 'A? www.debian.org', s: 'nome externo → encaminhador (testado na L2)', pc: 'wr', cls: 'wr' }
  ], 'Fluxo DNS e Kerberos para localizar o DC');
};
DG.dora = function (S) {
  return seq([
    { x: 200, cls: 'cli', t1: '💻 ' + S.CLI1, t2: 'sem IP (0.0.0.0)' },
    { x: 760, cls: 'srv', t1: '📡 Kea · ' + S.SRV1, t2: S.IP1 + ' · ' + S.IFLAN }
  ], [
    { f: 0, t: 1, l: 'DISCOVER (broadcast)', s: '0.0.0.0:68 → 255.255.255.255:67', pc: 'wr', cls: 'wr' },
    { f: 1, t: 0, l: 'OFFER ' + S.D1, s: 'pool ' + S.D1 + ' – ' + S.D2, cls: 'ok', pc: 'ok' },
    { f: 0, t: 1, l: 'REQUEST (broadcast)', s: '“aceito a oferta de ' + S.IP1 + '”', pc: 'wr', cls: 'wr' },
    { f: 1, t: 0, l: 'ACK ✔ concessão de 8 dias', s: 'opção 6 DNS ' + S.IP1 + ' · 15 ' + S.DOM + ' · sem 3 (gateway)', cls: 'ok', pc: 'ok' },
    { f: 0, t: 1, l: 'RENEW (unicast) a 50% da concessão', s: '4 dias depois, direto ao servidor', pc: 'v', cls: 'v' }
  ], 'Processo DHCP DORA com Kea');
};
DG.ssh = function (S) {
  var s = '';
  s += box(20, 40, 220, 110, 'cy', '🪟 Seu PC', 'PuTTY → 127.0.0.1:' + S.P1, 'ssh -p ' + S.P1 + ' …@127.0.0.1');
  s += box(330, 40, 300, 110, 'net', '🔁 Motor NAT do VirtualBox', 'regra “SSH - ' + S.VS1 + '”', 'host :' + S.P1 + ' → ' + S.NATIP1 + ':' + S.GPORT);
  s += box(720, 40, 220, 110, 'srv', '🐧 ' + S.SRV1, 'sshd na porta ' + S.GPORT, S.IFNAT + ' · ' + S.NATIP1);
  s += ln('M240 80 H328', 'ac flow', true) + ln('M630 80 H718', 'ac flow', true);
  s += ln('M718 120 H630', 'ok flow', true) + ln('M328 120 H240', 'ok flow', true);
  s += tx(284, 72, 'TCP ' + S.P1, 'lbl2') + tx(674, 72, 'TCP ' + S.GPORT, 'lbl2') + tx(674, 140, 'resposta', 'lbl2') + tx(284, 140, 'resposta', 'lbl2');
  s += pk('M240 80 H330 M630 80 H720', 2.6, 0, '') + pk('M720 120 H630 M330 120 H240', 2.6, -1.3, 'ok');
  s += box(330, 180, 300, 56, 'ghost', '🔐 Criptografia de ponta a ponta', 'o VirtualBox só repassa bytes cifrados');
  s += tx(480, 262, 'Sem a regra, a porta ' + S.GPORT + ' da VM é inalcançável: a Rede NAT só deixa entrar o que você redireciona.', 'lbl2');
  return svg(960, 276, s, 'SSH com redirecionamento de portas na Rede NAT');
};
DG.nics = function (S) {
  var s = '';
  s += tx(140, 24, 'VirtualBox (configuração da VM)', 'lbl') + tx(480, 24, 'kernel / udev (nome previsível)', 'lbl') + tx(820, 24, 'endereço e papel', 'lbl');
  s += box(20, 40, 240, 90, 'cy', 'Adaptador 1', 'Rede NAT · Acesso Remoto ' + S.VS1, 'MAC 08:00:27:…');
  s += box(360, 40, 240, 90, 'net', S.IFNAT, 'en = Ethernet', 'p0s3 = barramento 0, slot 3');
  s += box(700, 40, 240, 90, 'cy', '🌐 NAT · ' + S.NATIP1 + '/24', 'rota padrão (default)', 'internet + SSH');
  s += box(20, 170, 240, 90, 'srv', 'Adaptador 2', 'Rede Interna · ' + S.LAN, 'MAC 08:00:27:…');
  s += box(360, 170, 240, 90, 'net', S.IFLAN, 'en = Ethernet', 'p0s8 = barramento 0, slot 8');
  s += box(700, 170, 240, 90, 'srv', '🏢 LAN · ' + S.IP1 + '/24', 'sem gateway', 'domínio, DHCP, SMB');
  s += ln('M260 85 H358', 'ac', true) + ln('M600 85 H698', 'ac', true) + ln('M260 215 H358', 'ok', true) + ln('M600 215 H698', 'ok', true);
  s += pk('M260 85 H700', 2.6, 0, '') + pk('M260 215 H700', 2.6, -1.3, 'ok');
  s += tx(480, 292, 'Regra de ouro: quem tem a rota padrão e o IP 10.0.x é a NAT. Confirme com  ip -br addr  e  ip route — nunca pelo nome.', 'lbl2');
  return svg(960, 306, s, 'Como a placa da VM vira um nome no Linux');
};
DG.evolucao = function (S) {
  var R = [
    ['ifconfig · route · arp · netstat', 'net-tools', 'ip · ss', 'iproute2'],
    ['/etc/network/interfaces', 'ifupdown', '/etc/netplan/*.yaml', 'netplan (Ubuntu)'],
    ['ifcfg-eth0 · network-scripts', 'RHEL ≤ 8', '*.nmconnection (keyfile)', 'NetworkManager (RHEL 10)'],
    ['dhcpd.conf · dhclient', 'ISC DHCP (fim em 2022)', 'kea-dhcp4.conf', 'Kea DHCP'],
    ['ntpd · ntpdate', 'NTP clássico', 'chronyd · chronyc', 'chrony'],
    ['iptables -A …', 'iptables', 'nft · ufw · firewall-cmd', 'nftables'],
    ['service · /etc/init.d', 'SysV init', 'systemctl · journalctl', 'systemd'],
    ['nslookup', 'diagnóstico mínimo', 'dig · host · resolvectl', 'BIND utils / systemd']
  ], s = '';
  s += tx(200, 24, '⛔ obsoleto / legado', 'lbl') + tx(760, 24, '✅ atual — é o que usamos', 'lbl');
  R.forEach(function (r, i) {
    var y = 40 + i * 46;
    s += '<g class="pulse" style="animation-delay:' + (i * 0.25) + 's">' + box(20, y, 360, 38, 'bad', r[0]) + '</g>';
    s += tx(200, y + 52 - 18, '', 'lbl2');
    s += box(580, y, 360, 38, 'cli', r[2]);
    s += tx(480, y + 16, r[1], 'lbl2') + tx(480, y + 31, '→ ' + r[3], 'lbl2');
    s += ln('M380 ' + (y + 19) + ' H576', 'flow ok', true);
  });
  return svg(960, 40 + R.length * 46 + 8, s, 'De ferramentas obsoletas para as atuais');
};
DG.rocky = function (S) {
  var s = '';
  var B = [['📦 SRPM oficial', 'samba-*.el10.src.rpm', 'dnf download --source'], ['🛠️ rpmbuild --with dc', 'liga o DC que a Red Hat desliga', '~30–60 min'], ['🗂️ repositório local', '/srv/repo-samba-dc', 'createrepo_c'], ['✅ dnf install samba-dc', 'gerenciado pelo dnf', 'versão = a do Rocky'], ['🔒 dnf.conf exclude', 'impede troca “silenciosa”', 'recompilar a cada update']];
  B.forEach(function (b, i) {
    var x = 16 + i * 190;
    s += box(x, 40, 176, 92, i === 1 ? 'gpo' : i === 4 ? 'bad' : 'srv', b[0], b[1], b[2]);
    if (i < B.length - 1) s += ln('M' + (x + 176) + ' 86 H' + (x + 188), 'ac', true);
  });
  s += pk('M100 86 H860', 5, 0, 'wr');
  s += tx(480, 160, 'Mesmo código-fonte e mesmos patches do Rocky — só muda a opção de compilação que inclui o controlador de domínio.', 'lbl2');
  return svg(960, 176, s, 'Gerar os pacotes do Samba AD DC no Rocky Linux');
};
DG.ipbar = function (S) {
  var seg = [['.0', 'Rede', 'net'], ['.1', 'Gateway (reservado)', 'res'], ['.2', S.SRV1, 'srv'], ['.3', S.SRV2, 'srv'], ['.4', S.SRV3, 'res'], ['.5', 'Impressora', 'res'], ['.6', 'Access point', 'res'], ['.7', 'Switch', 'res'], ['.8–.10', 'Expansão', 'res'], ['.11 – .254', 'Pool do Kea · 244 endereços', 'dhcp'], ['.255', 'Broadcast', 'net']];
  return '<div class="ipbar" role="img" aria-label="Faixas de IP da rede ' + T(S.REDE) + '">' + seg.map(function (x) { return '<div class="' + x[2] + '"><b>' + T(x[0]) + '</b><span>' + T(x[1]) + '</span></div>'; }).join('') + '</div>';
};
DG.hierarquia = function (S) {
  var s = '';
  s += box(370, 12, 260, 56, 'srv', '🏛️ Domínio ' + S.DOM, S.DN);
  s += pill(645, 16, 300, '📜 Default Domain Policy · senhas e bloqueio');
  s += ln('M500 68 V96', '') + ln('M155 96 H675', '') + ln('M155 96 V120', '') + ln('M395 96 V120', 'dsh') + ln('M675 96 V120', '');
  s += box(40, 120, 230, 52, 'cy', '📁 OU Domain Controllers', S.SRV1 + ' · ' + S.SRV2);
  s += box(290, 120, 210, 52, 'ghost', 'CN=Users · CN=Computers', 'contêineres — sem GPO');
  s += box(560, 120, 230, 52, 'net', '📁 OU Empresa', 'raiz da empresa');
  s += ln('M675 172 V216', '') + ln('M430 216 H870', '') + ln('M430 216 V240', '') + ln('M650 216 V240', '') + ln('M870 216 V240', '');
  s += box(330, 240, 200, 50, 'net', '📁 Usuarios', '10 usuários');
  s += box(560, 240, 180, 50, 'net', '📁 Grupos', 'GG_* · DL_FS_*');
  s += box(770, 240, 200, 50, 'net', '📁 Computadores', S.CLI1 + ' · ' + S.CLI2);
  s += pill(80, 254, 240, '📜 GPO_USR_* (5 obrigatórias)');
  s += ln('M430 290 V330', '') + ln('M190 330 H550', '');
  var set = [['RH', '👔 Ana', '🎓 Bia'], ['Financeiro', '👔 Carlos', '🎓 Duda · Eduardo'], ['Diretoria', '👔 Fernanda', '🎓 Gabriel'], ['Comercial', '👔 Helena', '🎓 Igor · Julia']];
  set.forEach(function (st, i) {
    var x = 135 + i * 120, cx = x + 55;
    s += ln('M' + cx + ' 330 V350', '') + box(x, 350, 110, 44, 'cli', '📁 ' + st[0]);
    s += tx(cx, 414, st[1], 't3') + tx(cx, 431, st[2], 't3');
  });
  s += pk('M500 68 V96 H675 V216 H430 V330 H190 V350', 4.5, 0, 'wr') + pk('M500 68 V96 H675 V216 H870 V240', 3.6, -1.8, 'wr');
  s += tx(500, 460, 'samba-tool ou create · group add · user create — a mesma árvore da versão Windows', 'lbl2');
  return svg(1000, 474, s, 'Árvore do domínio, OUs e GPOs');
};
DG.agdlp = function (S) {
  var s = '';
  [['A — contas', 95], ['G — global do setor', 295], ['G — agregador', 505], ['DL — domínio local', 720], ['P — permissão', 922]].forEach(function (h) { s += tx(h[1], 30, h[0], 'lbl'); });
  s += box(20, 80, 150, 50, 'cli', '👔 Ana Souza', 'ana.souza') + box(20, 280, 150, 50, 'cli', '🎓 Bia Lima', 'bia.lima');
  s += box(200, 80, 190, 50, 'srv', 'GG_RH_GERENTES', '--group-scope=Global') + box(200, 280, 190, 50, 'srv', 'GG_RH_ESTAGIARIOS', '--group-scope=Global');
  s += box(420, 150, 170, 46, 'srv dash', 'GG_GERENTES', 'agrega os 4 setores') + box(420, 350, 170, 46, 'srv dash', 'GG_ESTAGIARIOS', 'agrega os 4 setores');
  s += box(620, 60, 200, 46, 'net', 'DL_FS_RH_TOTAL', '--group-scope=Domain') + box(620, 150, 200, 46, 'net', 'DL_FS_PUBLICO_TOTAL', 'domínio local');
  s += box(620, 260, 200, 46, 'net', 'DL_FS_RH_LEITURA', '--group-scope=Domain') + box(620, 350, 200, 46, 'net', 'DL_FS_PUBLICO_LEITURA', 'domínio local');
  s += box(858, 110, 128, 60, 'gpo', '📁 RH', 'CHANGE · READ') + box(858, 300, 128, 60, 'gpo', '📁 Publico', 'CHANGE · READ');
  var E = [[170, 105, 200, 105, 'ok'], [390, 105, 620, 83, 'ac'], [390, 105, 420, 173, 'ac'], [590, 173, 620, 173, 'ac'], [820, 83, 858, 140, 'wr'], [820, 173, 858, 330, 'wr'],
    [170, 305, 200, 305, 'ok'], [390, 305, 620, 283, 'ac'], [390, 305, 420, 373, 'ac'], [590, 373, 620, 373, 'ac'], [820, 283, 858, 140, 'v'], [820, 373, 858, 330, 'v']];
  E.forEach(function (e) { s += ln(curve(e[0], e[1], e[2], e[3]), e[4]); });
  s += pk('M170 105 H390 C505 105 505 83 620 83 H820 C839 83 839 140 858 140', 4, 0, 'ok');
  s += pk('M170 305 H390 C505 305 505 283 620 283 H820 C839 283 839 140 858 140', 4, -1, 'v');
  s += tx(500, 425, 'amarelo = alterar (CHANGE) · roxo = ler (READ) · trocar a Bia de cargo = trocar 1 grupo global', 'lbl2');
  return svg(1000, 440, s, 'Modelo AGDLP no Samba');
};
DG.gpoLSDOU = function (S) {
  var L = [['L · Local', 'gpedit.msc do próprio Windows', 630], ['S · Site', 'Default-First-Site-Name', 560], ['D · Domínio ' + S.DOM, 'Default Domain Policy', 490], ['OU · Empresa', 'herda do domínio', 420], ['OU · Usuarios', 'GPO_USR_PAPELPAREDE · _RESTRICOES · _PAINEL · _ATALHOS · _MAPAS', 350], ['OU · RH', 'a mais próxima do objeto vence em conflito', 320]], s = '';
  L.forEach(function (l, i) {
    var w = l[2], x = 345 - w / 2, y = 16 + i * 62;
    s += box(x, y, w, 50, i === 2 ? 'srv' : i > 2 ? 'net' : 'ghost', l[0], l[1]);
    if (i < L.length - 1) s += ln('M345 ' + (y + 50) + ' V' + (y + 62), 'wr', true);
  });
  s += box(245, 398, 200, 46, 'cli', '👤 bia.lima @ ' + S.CLI2, 'resultado final (gpresult)');
  s += ln('M345 376 V396', 'wr', true) + pk('M345 8 V400', 4.2, 0, 'wr');
  var notes = ['🏛️ Quem guarda: Samba (AD + SYSVOL)', '💻 Quem aplica: o Windows cliente', '👤 Usuário: aplica no logon', '🔄 A cada 90 min ± 30', '⚡ gpupdate /force no cliente', '🎯 Filtragem: dsacl na GPO', '📦 samba-tool gpo create/setlink', '🧾 samba-tool gpo load (JSON)'];
  s += '<rect class="bx" x="692" y="16" width="262" height="' + (notes.length * 26 + 26) + '" rx="14"/>';
  notes.forEach(function (t, i) { s += tx(706, 44 + i * 26, t, 'lbl2', 'start'); });
  return svg(960, 460, s, 'Ordem de processamento de GPO LSDOU');
};
DG.abe = function (S) {
  function win(title, items, foot) {
    return '<div class="win"><div class="wh"><i></i><i></i><i></i><span>' + T(title) + '</span></div><div class="wb">' +
      items.map(function (it) { return '<div class="f ' + (it[2] || '') + '">📁 ' + T(it[0]) + '<em>' + T(it[1]) + '</em></div>'; }).join('') +
      (foot ? '<div class="small mut" style="margin-top:8px">' + T(foot) + '</div>' : '') + '</div></div>';
  }
  return '<div class="abe">' +
    win('Antes · \\\\' + S.SRV1 + '\\Dados · bia.lima', [['RH', '👁 leitura', 'ok'], ['Financeiro', '⛔ acesso negado', 'x'], ['Diretoria', '⛔ acesso negado', 'x'], ['Comercial', '⛔ acesso negado', 'x'], ['Publico', '👁 leitura', 'ok']], 'Vê o nome de tudo — e descobre a estrutura da empresa.') +
    win('Depois · hide unreadable = yes · bia.lima', [['RH', '👁 leitura', 'ok'], ['Publico', '👁 leitura', 'ok']], '🙈 3 pastas ocultas: só aparece o que ela consegue abrir.') + '</div>';
};
DG.backup = function (S) {
  var s = '';
  s += box(20, 40, 200, 90, 'srv', '🏛️ ' + S.SRV1, 'samba parado? não precisa', 'backup offline = cópia íntegra');
  s += box(270, 40, 220, 90, 'gpo', '📦 .tar.bz2', 'sam.ldb · sysvol · smb.conf', 'samba-tool domain backup');
  s += box(540, 40, 180, 90, 'cy', '🗄️ /var/backups/samba', 'retenção: 5 últimos', 'timer diário (systemd)');
  s += box(770, 40, 170, 90, 'cli', '🪟 seu PC', 'cópia fora da VM', 'scp / pscp');
  s += ln('M220 85 H268', 'ac flow', true) + ln('M490 85 H538', 'ac flow', true) + ln('M720 85 H768', 'ok flow', true);
  s += box(270, 170, 450, 70, 'net', '🧪 Prova de restauração (sem derrubar o DC)', 'restore → /root/restauracao-teste · ldbsearch no banco restaurado');
  s += ln('M380 130 V168', 'v', true);
  s += pk('M220 85 H770', 3.4, 0, '') + pk('M380 130 V170', 1.6, -0.6, 'v');
  s += tx(480, 270, 'Backup que nunca foi restaurado é só uma esperança. A lição termina com a prova.', 'lbl2');
  return svg(960, 284, s, 'Fluxo de backup do Samba AD');
};
DG.fsmo = function (S) {
  var s = '';
  s += '<rect class="bx bad" x="30" y="50" width="260" height="320" rx="16"/>' + tx(160, 80, '🐧 ' + S.SRV1, 't1') + tx(160, 100, S.IP1 + ' · a ser aposentado', 't2');
  s += '<rect class="bx srv" x="710" y="50" width="260" height="320" rx="16"/>' + tx(840, 80, '🐧 ' + S.SRV2, 't1') + tx(840, 100, S.IP2 + ' · novo DC', 't2');
  var R = [['SchemaMasterRole', 'floresta'], ['DomainNamingMasterRole', 'floresta'], ['PdcEmulationMasterRole', 'domínio'], ['RidAllocationMasterRole', 'domínio'], ['InfrastructureMasterRole', 'domínio']];
  R.forEach(function (r, i) {
    var a = (0.08 + 0.13 * i).toFixed(2), b = (0.16 + 0.13 * i).toFixed(2), y = 122 + i * 46;
    s += '<g><animateTransform attributeName="transform" type="translate" dur="10s" repeatCount="indefinite" values="0 0;0 0;680 0;680 0" keyTimes="0;' + a + ';' + b + ';1"/>' +
      '<rect class="bx gpo" x="50" y="' + y + '" width="232" height="36" rx="18"/>' + tx(64, y + 23, r[0], 'lbl', 'start') + tx(272, y + 23, r[1], 'lbl2', 'end') + '</g>';
  });
  s += ln('M300 210 H700', 'ac flow', true) + tx(500, 196, 'samba-tool fsmo transfer --role=all', 'lbl') + tx(500, 232, 'transfer: os dois DCs online', 'lbl2');
  s += box(30, 392, 460, 92, 'srv', '🅰️ Transfer (planejado)', 'origem online · passagem coordenada', 'depois: samba-tool domain demote no antigo');
  s += box(510, 392, 460, 92, 'bad', '🅱️ Seize (emergência)', 'origem perdida para sempre', 'fsmo seize + demote --remove-other-dead-server');
  return svg(1000, 500, s, 'Transferência dos papéis FSMO no Samba');
};
DG.replica = function (S) {
  var s = '';
  s += box(40, 40, 300, 150, 'srv', '🐧 ' + S.SRV1 + ' (PDC)', 'sam.ldb ⇄ DRS', 'sysvol = ORIGEM');
  s += box(620, 40, 300, 150, 'srv', '🐧 ' + S.SRV2, 'sam.ldb ⇄ DRS', 'sysvol = CÓPIA');
  s += ln('M340 90 H618', 'ac flow', true) + ln('M618 110 H342', 'ac flow', true) + tx(480, 82, 'diretório: replicação automática (drepl)', 'lbl');
  s += ln('M340 160 H618', 'wr flow', true) + tx(480, 152, 'SYSVOL: o Samba NÃO replica — rsync agendado', 'lbl');
  s += pk('M340 90 H620', 2.2, 0, '') + pk('M620 110 H340', 2.2, -1.1, '') + pk('M340 160 H620', 3, 0, 'wr');
  s += box(300, 220, 360, 60, 'net', '🪪 idmap.ldb copiado uma vez', 'mesmo UID/GID para o mesmo SID nos dois DCs');
  s += tx(480, 304, 'Por isso GPOs são criadas/alteradas sempre no DC dono do PDC Emulator.', 'lbl2');
  return svg(960, 318, s, 'Replicação entre DCs Samba');
};
DG.relacoes = function (S) {
  var s = '', C = [480, 250];
  var N = [
    [480, 44, '🧭 DNS', CH.dns === 'bind' ? 'named + DLZ' : 'interno do samba', 'SRV localiza o DC', 'ac'],
    [790, 112, '📡 Kea DHCP', 'opção 6 → DNS do AD', 'só na ' + S.IFLAN, 'cy'],
    [830, 270, '📜 GPO', 'AD + SYSVOL', 'aplicada pelo Windows', 'gpo'],
    [770, 432, '🗂️ OUs', 'organizam objetos', 'alvo de GPO', 'net'],
    [480, 470, '👥 Grupos', 'AGDLP', 'entram nas ACLs', 'srv'],
    [190, 432, '🔐 Arquivos', 'Samba + NT ACL', 'hide unreadable', 'cli'],
    [130, 270, '🎫 Kerberos', 'TGT e tíquetes', 'depende do chrony', 'net'],
    [170, 112, '🔁 FSMO · 💾 backup', 'papéis únicos', 'samba-tool domain backup', 'bad']
  ];
  N.forEach(function (n) { s += ln('M' + C[0] + ' ' + C[1] + ' L' + n[0] + ' ' + n[1], 'flow ' + (n[5] === 'gpo' ? 'wr' : n[5] === 'cli' ? 'ok' : 'ac')); });
  N.forEach(function (n) { s += box(n[0] - 105, n[1] - 32, 210, 64, n[5], n[2], n[3], n[4]); });
  s += box(C[0] - 110, C[1] - 38, 220, 76, 'srv', '🏛️ Samba AD DC', S.DOM, 'identidade · autenticação');
  return svg(960, 520, s, 'Relação entre os serviços do laboratório');
};
function renderDG() { $$('.dg[data-dg]').forEach(function (d) { var f = DG[d.getAttribute('data-dg')]; d.innerHTML = f ? f(S) : ''; }); if (window.RNET) RNET.render(); }

/* ================= simulador de permissões Linux =================
   O aluno escolhe arquivo ou pasta, liga/desliga r w x por classe e os bits
   especiais, e vê ao vivo: ls -l, octal, simbólico, chmod e "quem consegue o quê". */
var PERM = { tipo: 'f', bits: 0o640, umask: 0o022, quem: 'grupo', acao: 0, nome: 'relatorio.pdf' };
var PRESETS = { f: [['600', 'só o dono'], ['640', 'dono lê/grava · grupo lê'], ['644', 'todos leem'], ['660', 'dono e grupo gravam'], ['700', 'script privado'], ['750', 'script do grupo'], ['755', 'programa público']],
  d: [['700', 'pasta privada'], ['750', 'grupo entra e lista'], ['770', 'pasta do setor'], ['2770', 'setor + herda grupo (SGID)'], ['755', 'pública só leitura'], ['1777', 'como /tmp (sticky)']] };
var ACOES = { f: [['📖 ler o conteúdo', 4], ['✏️ alterar o conteúdo', 2], ['▶️ executar como programa', 1]],
  d: [['📋 listar (ls)', 4, 0], ['🚪 entrar (cd) / abrir algo dentro', 1, 0], ['➕ criar ou apagar arquivos dentro', 2, 1]] };
var QUEM = [['dono', 'ana.souza (dona)'], ['grupo', 'bia.lima (do grupo rh)'], ['outros', 'joao (outro usuário)']];
function permStr(b, tipo) {
  var r = (tipo === 'd' ? 'd' : '-'), L = 'rwx';
  for (var c = 2; c >= 0; c--) for (var k = 0; k < 3; k++) {
    var on = (b >> (c * 3 + 2 - k)) & 1, ch = on ? L[k] : '-';
    if (k === 2) {
      if (c === 2 && (b & 0o4000)) ch = on ? 's' : 'S';
      if (c === 1 && (b & 0o2000)) ch = on ? 's' : 'S';
      if (c === 0 && (b & 0o1000)) ch = on ? 't' : 'T';
    }
    r += ch;
  }
  return r;
}
function symb(b) {
  var o = [], N = ['u', 'g', 'o'];
  for (var c = 2; c >= 0; c--) {
    var v = (b >> (c * 3)) & 7, t = (v & 4 ? 'r' : '') + (v & 2 ? 'w' : '') + (v & 1 ? 'x' : '');
    if (c === 2 && (b & 0o4000)) t += 's'; if (c === 1 && (b & 0o2000)) t += 's'; if (c === 0 && (b & 0o1000)) t += 't';
    o.push(N[2 - c] + '=' + t);
  }
  return o.join(',');
}
function oct(b) { var s = (b & 0o7777).toString(8); return s.length < 3 ? ('000' + s).slice(-3) : (b & 0o7000 ? ('0000' + s).slice(-4) : ('000' + s).slice(-3)); }
function initPerm() {
  var root = $('#permSim'); if (!root) return;
  root.innerHTML =
    '<div class="ps-top"><div class="seg" role="group" aria-label="Tipo"><button type="button" data-t="f">📄 Arquivo</button><button type="button" data-t="d">📁 Pasta</button></div>' +
    '<label class="ps-oct">octal <input id="psOct" maxlength="4" inputmode="numeric" spellcheck="false"></label></div>' +
    '<div class="ps-ls"><code id="psLs"></code></div>' +
    '<div class="ps-grid" id="psGrid"></div>' +
    '<div class="ps-sp" id="psSp"></div>' +
    '<div class="ps-pre"><span class="mut small">Modelos:</span> <span id="psPre"></span></div>' +
    '<div class="g2"><div class="ps-out" id="psOut"></div><div class="ps-test"><b>🧪 Quem consegue?</b><div class="seg" id="psQuem"></div><div class="seg" id="psAcao"></div><div id="psRes" class="ps-res"></div></div></div>' +
    '<div class="ps-um"><b>🎭 umask</b> — a “máscara” que tira permissões de tudo que é criado: <select id="psUm"><option value="18">022 (padrão)</option><option value="23">027 (empresa)</option><option value="63">077 (privado)</option><option value="2">002 (grupo colabora)</option></select> <span id="psUmR"></span></div>';
  $$('[data-t]', root).forEach(function (b) { b.addEventListener('click', function () { PERM.tipo = b.getAttribute('data-t'); PERM.nome = PERM.tipo === 'd' ? 'RH/' : 'relatorio.pdf'; PERM.bits = PERM.tipo === 'd' ? 0o2770 : 0o640; PERM.acao = 0; PERM.render(); }); });
  $('#psOct').addEventListener('input', function () { var v = this.value.trim(); if (/^[0-7]{3,4}$/.test(v)) { PERM.bits = parseInt(v, 8); PERM.render(true); } });
  $('#psUm').addEventListener('change', function () { PERM.umask = parseInt(this.value, 10); PERM.render(); });
  PERM.render = function (fromOct) {
    var b = PERM.bits, t = PERM.tipo;
    $$('[data-t]', root).forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-t') === t); });
    if (!fromOct) $('#psOct').value = oct(b);
    var ls = permStr(b, t), prev = PERM._ls || ls, h = '';
    for (var i = 0; i < ls.length; i++) h += '<i class="' + (ls[i] !== prev[i] ? 'chg' : '') + (i > 0 && ls[i] !== '-' ? ' on' : '') + '">' + ls[i] + '</i>';
    PERM._ls = ls;
    $('#psLs').innerHTML = h + ' <span class="mut">1 ana.souza rh 4096 nov 23 10:30</span> <b>' + esc(PERM.nome) + '</b>';
    var G = '<div></div><div class="hd">r <small>ler · 4</small></div><div class="hd">w <small>gravar · 2</small></div><div class="hd">x <small>' + (t === 'd' ? 'entrar' : 'executar') + ' · 1</small></div><div class="hd">soma</div>';
    ['dono (u) · ana.souza', 'grupo (g) · rh', 'outros (o)'].forEach(function (nm, ci) {
      var c = 2 - ci, v = (b >> (c * 3)) & 7;
      G += '<div class="rl">' + nm + '</div>';
      [4, 2, 1].forEach(function (bit) { var on = v & bit; G += '<button type="button" class="bt' + (on ? ' on' : '') + '" data-c="' + c + '" data-b="' + bit + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + (on ? '✔' : '—') + '</button>'; });
      G += '<div class="sm">' + v + '</div>';
    });
    $('#psGrid').innerHTML = G;
    $$('#psGrid .bt').forEach(function (x) { x.addEventListener('click', function () { PERM.bits ^= (parseInt(x.getAttribute('data-b'), 10) << (parseInt(x.getAttribute('data-c'), 10) * 3)); PERM.render(); }); });
    var SP = [[0o4000, 'SUID', 'roda com o dono do arquivo (ex.: passwd)'], [0o2000, 'SGID', t === 'd' ? 'arquivos novos herdam o GRUPO da pasta' : 'roda com o grupo do arquivo'], [0o1000, 'sticky', t === 'd' ? 'cada um só apaga o que é seu (/tmp)' : 'sem efeito em arquivos']];
    $('#psSp').innerHTML = SP.map(function (x) { var on = b & x[0]; return '<button type="button" class="spb' + (on ? ' on' : '') + '" data-m="' + x[0] + '"><b>' + x[1] + ' · ' + (x[0] >> 9) + '</b><span>' + x[2] + '</span></button>'; }).join('');
    $$('#psSp .spb').forEach(function (x) { x.addEventListener('click', function () { PERM.bits ^= parseInt(x.getAttribute('data-m'), 10); PERM.render(); }); });
    $('#psPre').innerHTML = PRESETS[t].map(function (p) { return '<button type="button" class="chip pb" data-p="' + p[0] + '" title="' + esc(p[1]) + '">' + p[0] + ' <span class="mut">' + esc(p[1]) + '</span></button>'; }).join(' ');
    $$('#psPre .pb').forEach(function (x) { x.addEventListener('click', function () { PERM.bits = parseInt(x.getAttribute('data-p'), 8); PERM.render(); }); });
    var o = oct(b), alvo = t === 'd' ? '/srv/dados/RH' : 'relatorio.pdf';
    $('#psOut').innerHTML = '<div class="kv"><b>ls -l</b><code>' + esc(ls) + '</code><b>octal</b><code>' + o + '</code><b>simbólico</b><code>' + symb(b) + '</code><b>stat</b><code>stat -c \'%a %A\' ' + esc(alvo) + '</code></div>' +
      '<div class="ps-cmd"><code>chmod ' + o + ' ' + esc(alvo) + '</code><code>chmod ' + symb(b) + ' ' + esc(alvo) + '</code></div>' +
      '<p class="small mut">Leia o octal por dígito: ' + (o.length === 4 ? '<b>' + o[0] + '</b> = especiais · ' : '') + '<b>' + o.slice(-3, -2) + '</b> dono · <b>' + o.slice(-2, -1) + '</b> grupo · <b>' + o.slice(-1) + '</b> outros. Cada dígito é a soma r=4 + w=2 + x=1.</p>';
    $('#psQuem').innerHTML = QUEM.map(function (q) { return '<button type="button" data-q="' + q[0] + '" class="' + (PERM.quem === q[0] ? 'on' : '') + '">' + q[1] + '</button>'; }).join('');
    $$('#psQuem button').forEach(function (x) { x.addEventListener('click', function () { PERM.quem = x.getAttribute('data-q'); PERM.render(); }); });
    var A = ACOES[t]; if (PERM.acao >= A.length) PERM.acao = 0;
    $('#psAcao').innerHTML = A.map(function (a, i) { return '<button type="button" data-a="' + i + '" class="' + (PERM.acao === i ? 'on' : '') + '">' + a[0] + '</button>'; }).join('');
    $$('#psAcao button').forEach(function (x) { x.addEventListener('click', function () { PERM.acao = parseInt(x.getAttribute('data-a'), 10); PERM.render(); }); });
    var ci2 = PERM.quem === 'dono' ? 2 : PERM.quem === 'grupo' ? 1 : 0, cls = (b >> (ci2 * 3)) & 7, a = A[PERM.acao];
    var need = a[1] | (t === 'd' && a[2] ? 1 : 0), okk = (cls & need) === need;
    var nomeCls = ['outros', 'grupo', 'dono'][ci2];
    var expl = 'O Linux testa na ordem <b>dono → grupo → outros</b> e usa <b>só a primeira classe</b> que combina: aqui vale a classe <b>' + nomeCls + '</b> = <code>' + permStr(cls << 6, 'f').slice(1, 4) + '</code>.';
    if (t === 'd' && a[2]) expl += ' Criar/apagar dentro de uma pasta exige <b>w e x</b> na pasta (a permissão do arquivo em si não importa).';
    if (t === 'd' && a[1] === 4 && okk && !(cls & 1)) expl += ' Sem <b>x</b>, o ls mostra os nomes mas não consegue ler os detalhes.';
    if (PERM.quem === 'dono' && !okk && (((b >> 3) & 7) & need) === need) expl += ' ⚠️ Pegadinha: o grupo teria acesso, mas a dona cai na classe “dono” e para ali.';
    if (t === 'd' && (b & 0o1000) && a[2] && PERM.quem !== 'dono') expl += ' 🧷 Sticky ligado: ' + (okk ? 'cria arquivos, mas só apaga os próprios.' : '');
    $('#psRes').innerHTML = '<div class="ps-v ' + (okk ? 'ok' : 'no') + '">' + (okk ? '✅ PERMITIDO' : '⛔ NEGADO') + '</div><p class="small">' + expl + '</p>';
    var um = PERM.umask;
    $('#psUmR').innerHTML = '→ arquivo novo: <code>' + oct(0o666 & ~um) + '</code> <code>' + permStr(0o666 & ~um, 'f') + '</code> · pasta nova: <code>' + oct(0o777 & ~um) + '</code> <code>' + permStr(0o777 & ~um, 'd') + '</code>';
  };
  PERM.render();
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
  initLessonScripts(v); renderLessonScripts();
  $$('[data-tok]', v).forEach(function (el) { var k = el.getAttribute('data-tok'); el.textContent = S[k] != null ? S[k] : '{{' + k + '}}'; });
  renderCode(); renderDG(); searchText(v);
}

function init() {
  var th = LS.get('lx.theme', null);
  if (th) document.documentElement.setAttribute('data-theme', th);
  $('#themeBtn').addEventListener('click', function () {
    var n = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', n); LS.set('lx.theme', n);
  });
  $('#menuBtn').addEventListener('click', function () { $('#side').classList.toggle('open'); });
  VIEWS = $$('article.view');
  initCode();
  wrapTokens($('.app'));
  initLessonTabs(); initTabs(); initMQ();
  buildNav(); addPrevNext(); renderDone();
  initLab(); initChoices(); initLessonScripts(); initPerm();
  applyCH();
  update();
  initSearch();
  window.addEventListener('hashchange', function () { route(); renderDG(); if (window.FIX) FIX.refresh(); });
  route();
}
init();
window.LABAPI = { S: function () { return S; }, copyText: copyText, hl: hl, repl: repl, keep: keepInPlace, hydrate: hydrate };   // ponte para os componentes comuns (rnet.js)
})();
