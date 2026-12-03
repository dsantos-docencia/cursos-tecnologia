#!/usr/bin/env python3
# Confere que o menu e os cursos funcionam sem internet, direto do disco
# Falha (código 1) se: alguma página carrega script, estilo, fonte ou imagem de fora;
# um arquivo local referenciado não existe; um curso não tem o botão de voltar ao menu
# ou o endereço do repositório para as Issues.
# Uso: python3 tools/check_offline.py   (na raiz do repositório)
# © 2026 Prof. Daniel Santos · Grupo Iconne · CC BY-NC-SA 4.0
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = 'dsantos-docencia/cursos-tecnologia'

# Recursos que o navegador baixa sozinho ao abrir a página (links <a> não contam: só abrem se o aluno clicar)
EXTERNAL = [
    (re.compile(r'<script\b[^>]*\bsrc\s*=\s*["\']?(?:https?:)?//', re.I), 'script externo'),
    (re.compile(r'<link\b[^>]*\bhref\s*=\s*["\']?(?:https?:)?//', re.I), 'link externo (CSS, fonte ou preconnect)'),
    (re.compile(r'<(?:img|iframe|video|audio|source)\b[^>]*\bsrc\s*=\s*["\']?(?:https?:)?//', re.I), 'mídia externa'),
    (re.compile(r'@import\s+(?:url\()?\s*["\']?(?:https?:)?//', re.I), '@import externo'),
    (re.compile(r'url\(\s*["\']?https?://', re.I), 'url() externo no CSS'),
]
LOCAL_REF = re.compile(r'<(?:script|link|img)\b[^>]*\b(?:src|href)\s*=\s*"([^"#?:]+)"', re.I)


def courses():
    # Toda pasta da raiz com index.html é um curso
    return sorted(d for d in os.listdir(ROOT)
                  if not d.startswith(('.', '_')) and d not in ('tools', 'dist')
                  and os.path.isfile(os.path.join(ROOT, d, 'index.html')))


def check_file(path, errors):
    text = open(path, encoding='utf-8', errors='replace').read()
    rel = os.path.relpath(path, ROOT)
    for rx, what in EXTERNAL:
        for m in rx.finditer(text):
            line = text.count('\n', 0, m.start()) + 1
            errors.append('%s:%d: %s → %s' % (rel, line, what, m.group(0)[:90]))
    if path.endswith('.html'):
        for ref in LOCAL_REF.findall(text):
            target = os.path.normpath(os.path.join(os.path.dirname(path), ref))
            if not os.path.exists(target):
                errors.append('%s: arquivo local não encontrado → %s' % (rel, ref))
    return text


def main():
    errors = []
    menu = os.path.join(ROOT, 'index.html')
    if not os.path.isfile(menu):
        errors.append('index.html (menu de cursos) não encontrado na raiz')
        menu_text = ''
    else:
        menu_text = check_file(menu, errors)
    found = courses()
    if not found:
        errors.append('nenhum curso encontrado (pasta com index.html)')
    for c in found:
        # O menu precisa levar ao curso
        if 'href="%s/index.html"' % c not in menu_text:
            errors.append('index.html: o menu não tem link para %s/' % c)
        for dp, _, fs in os.walk(os.path.join(ROOT, c)):
            for f in fs:
                if f.endswith(('.html', '.js', '.css')):
                    t = check_file(os.path.join(dp, f), errors)
                    if f == 'index.html' and dp == os.path.join(ROOT, c):
                        # Botão 🏠 visível e Issues apontando para este repositório
                        if 'id="homeBtn"' not in t or 'title="Voltar ao menu de cursos" hidden' in t:
                            errors.append('%s/index.html: botão "🏠 Cursos" ausente ou oculto' % c)
                        if 'name="lab-repo" content="%s"' % REPO not in t:
                            errors.append('%s/index.html: lab-repo não aponta para %s' % (c, REPO))
    if errors:
        print('✗ %d problema(s):' % len(errors))
        for e in errors:
            print('  - ' + e)
        return 1
    print('✓ menu e %d curso(s) prontos para uso offline: %s' % (len(found), ', '.join(found)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
