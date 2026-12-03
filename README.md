# Cursos de Tecnologia

Cursos interativos de infraestrutura de servidores usados nos cursos técnicos de TI e Segurança Cibernética do **Senac SP** e da **Etec**. Cada curso monta uma empresa do zero no laboratório (VirtualBox), com teoria, implementação passo a passo preenchida com os dados da bancada do aluno, validação e fixação.

**▶ Abrir os cursos:** https://dsantos-docencia.github.io/cursos-tecnologia/

| Curso | Pasta | O que se monta |
|---|---|---|
| **Windows Server na Prática** | [`windows-server/`](windows-server/) | AD DS, DNS, DHCP com failover, GPO, DFS, backup, FSMO, migração para servidores novos, IIS, WDS, VPN, WSUS, NPS |
| **Linux Server na Prática** | [`linux-server/`](linux-server/) | Samba AD, DNS, Kea DHCP, ACL, GPO para clientes Windows, FSMO, nginx, PXE, WireGuard, espelho de pacotes, FreeRADIUS |

O menu da raiz (`index.html`) leva a cada curso, e o botão **🏠 Cursos**, no topo de qualquer tela, volta para o menu.

## Usar sem internet (laboratório)

As páginas não dependem de nada externo: funcionam direto do disco (`file://`), sem servidor.

1. Baixe o pacote: na página **[Releases](https://github.com/dsantos-docencia/cursos-tecnologia/releases/latest)**, arquivo `cursos-tecnologia-vX.Y.zip` (ou **Code › Download ZIP** nesta página).
2. Extraia e abra o `index.html` da raiz no navegador.

```bash
# Extrai o pacote numa pasta própria (Linux/macOS)
unzip cursos-tecnologia-*.zip -d cursos-tecnologia
```

```powershell
# Extrai o pacote numa pasta própria (Windows)
Expand-Archive -Path .\cursos-tecnologia-*.zip -DestinationPath .\cursos-tecnologia
```

Mantenha as pastas juntas: cada curso carrega as lições da própria pasta (`licoes/`).

## Achou um erro? Tem uma sugestão?

Abra uma **[Issue](https://github.com/dsantos-docencia/cursos-tecnologia/issues/new/choose)**. Dentro dos cursos, o botão **🐙 Reportar no GitHub** já preenche o curso, a lição e o bloco de código. Veja como escrever uma boa Issue em [CONTRIBUTING.md](CONTRIBUTING.md).

> Issues deste repositório são **públicas**. Nunca coloque senhas, nomes de colegas, RA ou prints com dados pessoais. Falha de segurança no material vai pelo canal privado descrito em [SECURITY.md](SECURITY.md).

## Estrutura

```text
index.html              menu de cursos
windows-server/         curso Windows Server na Prática
linux-server/           curso Linux Server na Prática
  index.html            página principal do curso
  assets/               aparência, motor do curso e roteiros passo a passo
  licoes/               uma lição por arquivo, carregada sob demanda
LEIA-ME.txt             instruções do pacote offline
tools/check_offline.py  confere que nenhuma página depende da internet
.github/                modelos de Issue e automações (publicação, rótulos, triagem, pacote)
```

## Automações

| Fluxo | Quando roda | O que faz |
|---|---|---|
| **Publicar** | envio para a `main` | confere o modo offline e publica o site no GitHub Pages |
| **Pacote offline** | tag `v*` (ex.: `v1.0`) | gera o zip completo e cria a Release |
| **Rótulos** | mudança em `.github/labels.json` | cria ou atualiza os rótulos das Issues |
| **Triagem** | Issue aberta ou editada | aplica o rótulo do curso escolhido no formulário |

## Licença e autoria

© 2026 Prof. Daniel Santos · Grupo Iconne. Material licenciado sob **[CC BY-NC-SA 4.0](LICENSE)** (Atribuição-NãoComercial-CompartilhaIgual): pode usar e adaptar em contexto não comercial, citando a autoria e mantendo a mesma licença.
