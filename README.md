# Concurso de Presépios 2026 — Votação Popular

Plataforma de votação popular do **Concurso de Presépios do Jardim de Natal 2026**
(Fundação da Cultura de Corumbá · Prefeitura Municipal de Corumbá).

- **Totem de votação** (página inicial, para os **tablets do estande**): código do cartão de votação → escolha de um presépio de cada categoria na mesma tela → confirmar → volta sozinho ao início.
- **Cartões de votação**: códigos de 8 números, de uso único e válidos só no dia impresso, gerados e impressos pelo painel. A equipe entrega um por pessoa (adultos e crianças). Nenhum dado pessoal é pedido.
- **Painel da organização** (`/admin`): indicadores, fotos, período, código dos tablets, apuração e CSV.
- **Hospedagem**: site estático no **GitHub Pages** + dados numa **Planilha Google** com **Apps Script** (mesmo esquema do Corumbá em Tela). Fotos numa pasta do **Google Drive**.
- Stack do site: Next.js 16 (exportação estática) · React 19 · TypeScript · Tailwind CSS 4.

---

## Sumário

1. [Como funciona](#1-como-funciona)
2. [Testar no computador](#2-testar-no-computador)
3. [Configurar a planilha (Apps Script)](#3-configurar-a-planilha-apps-script)
4. [Publicar no GitHub Pages](#4-publicar-no-github-pages)
5. [Preparar os tablets](#5-preparar-os-tablets)
   · [Acesso ao painel](#acesso-ao-painel)
6. [Cadastrar as fotografias](#6-cadastrar-as-fotografias)
7. [Configurar a votação](#7-configurar-a-votação)
8. [Encerramento e divulgação do resultado](#8-encerramento-e-divulgação-do-resultado)
9. [Privacidade (LGPD) e segurança](#9-privacidade-lgpd-e-segurança)
10. [Identidade visual](#10-identidade-visual)
11. [Estrutura do projeto](#11-estrutura-do-projeto)
12. [Checklist antes de abrir a votação](#12-checklist-antes-de-abrir-a-votação)

---

## 1. Como funciona

```
Celular / computador  ──►  Site (GitHub Pages)  ──►  Apps Script  ──►  Planilha Google + Drive
                           só arquivos estáticos     regras do concurso    dados e fotos
```

Todas as regras ficam **no Apps Script** (`planilha/Code.gs`) — quem tentar chamar o script sem passar pelo site esbarra nas mesmas regras:

| Regra | Como é garantida |
|---|---|
| Um voto por cartão | o código é marcado como usado no mesmo instante em que o voto é gravado, com trava (`LockService`) contra dois envios simultâneos |
| Cartão só vale no seu dia | código de outro dia é recusado ("Este cartão vale somente no dia…") |
| Um voto Tradicional **e** um Temático, juntos | gravados na mesma linha, no mesmo envio; sem os dois, nada é gravado |
| Cada voto na categoria certa | o script confere a categoria de cada presépio escolhido |
| Só no período configurado | o script confere data, hora e horário diário (fuso `America/Campo_Grande`) |
| Votar só nos tablets do estande | com o **código da exposição** ativo, o script recusa votos sem o código salvo nos tablets |
| Resultados sigilosos | contagens só aparecem no painel |
| Painel restrito | todas as ações de gestão exigem a senha da organização |
| Votos não editáveis pelo sistema | nem o site nem o painel têm operação de alterar ou apagar votos |

> "Uma pessoa, um voto" depende da entrega dos cartões: um cartão por pessoa, entregue pela equipe.

---

## 2. Testar no computador

Requisitos: [Node.js 20 ou superior](https://nodejs.org) (versão LTS).

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Sem o endereço da planilha, o site roda em **modo demonstração**: dados fictícios guardados só no seu navegador, votação aberta por 10 dias e painel em http://localhost:3000/admin com a senha `demo`. Códigos de teste prontos: `1000-0001` a `1000-0050`. Para ver como no tablet, use o modo de dispositivo do navegador (F12 → ícone de celular/tablet).

Para testar com a planilha real: copie `.env.example` para `.env.local`, coloque a URL do Apps Script e rode `npm run dev` de novo.

---

## 3. Configurar a planilha (Apps Script)

Use uma conta Google da organização que **permita compartilhar arquivos por link** (necessário para as fotos aparecerem no site).

1. Crie uma **Planilha Google** nova, por exemplo "Concurso de Presépios 2026 — votação".
2. Menu **Extensões → Apps Script**.
3. Apague o conteúdo do arquivo `Código.gs` e cole todo o conteúdo de **`planilha/Code.gs`** deste projeto. Salve (ícone de disquete).
4. No seletor de funções (ao lado de "Executar"), escolha **`configurarPlanilha`** e clique em **Executar**. Autorize o acesso à planilha e ao Drive quando o Google pedir (em "Avançado → Acessar", se aparecer o aviso de app não verificado).
   - Isso cria as abas *Participacoes*, *Presepios* (com os 14 presépios, 01–07 e A–G) *Configuracoes* e *Codigos*, a pasta de fotos no Drive e um segredo interno usado nas sessões do painel.
5. **Senha do painel**: ⚙️ **Configurações do projeto → Propriedades do script → Adicionar propriedade**: nome `SENHA_PAINEL`, valor = a senha da organização (use uma senha longa).
6. **Publicar o script**: **Implantar → Nova implantação → ⚙️ Tipo: App da Web**.
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
   - **Implantar** e copie a **URL do app da Web** (termina em `/exec`). Ela vai para o GitHub (seção 4).

**Se alterar o `Code.gs` depois**: Implantar → **Gerenciar implantações** → ✏️ editar → Versão: **Nova versão** → Implantar. A URL continua a mesma.

Não é preciso mexer na propriedade `SEGREDO` (criada sozinha).

### Capacidade
O Apps Script atende bem o volume de uma votação municipal. Cada registro de voto é gravado um por vez (para garantir que cada cartão vale uma vez só); em horário de pico, a confirmação pode levar alguns segundos — o site mostra "Registrando…" e repete a tentativa se o script estiver ocupado.

---

## 4. Publicar no GitHub Pages

1. Crie um repositório no GitHub (ex.: `concurso-presepios`) e envie todos os arquivos deste projeto para a branch `main`.
   - Repositório **público** funciona no plano gratuito (o código não tem nenhum segredo). Pages em repositório privado exige plano pago.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. **Settings → Secrets and variables → Actions → aba Variables → New repository variable**:
   - `NEXT_PUBLIC_API_URL` = a URL do app da Web do Apps Script (termina em `/exec`).
4. **Actions → Publicar no GitHub Pages → Run workflow** (depois disso, roda sozinho a cada envio para a `main`).
5. Em 1–2 minutos o site fica em `https://SEU-USUARIO.github.io/concurso-presepios/`.

A subpasta e o endereço são detectados automaticamente (`.github/workflows/publicar.yml`).

**Demonstração online antes da planilha**: crie a variável `NEXT_PUBLIC_DEMO_MODE` = `1` e publique. O link abre a versão de demonstração (dados fictícios em cada navegador). Quando a planilha estiver pronta, **apague essa variável**, crie `NEXT_PUBLIC_API_URL` e publique de novo.

**Domínio próprio** (ex.: `presepios.corumba.ms.gov.br`): Settings → Pages → *Custom domain* + registro CNAME no DNS apontando para `SEU-USUARIO.github.io`. Rode o workflow de novo.


---

## 5. Preparar os tablets

1. No painel → **Configurações**, preencha o **Código da exposição** (ex.: `ESTRELA`). Com ele, quem abrir o link fora do estande não consegue votar.
2. Em cada tablet, abra o endereço do site (`https://SEU-USUARIO.github.io/concurso-presepios/`). Na primeira vez aparece **"Configurar este tablet"**: a equipe digita o código e toca em **Salvar**. Ele fica guardado no tablet.
3. **Tela cheia**: no navegador, use **"Adicionar à tela inicial"** e abra pelo ícone criado — o site abre em tela cheia, como um aplicativo.
4. **Travar no site** (recomendado): no iPad, *Ajustes → Acessibilidade → Acesso Guiado*; no Android, *Configurações → Segurança → Fixar app/tela*. Assim o votante não sai do totem.
5. Deixe os tablets na tomada. O site tenta manter a tela acesa e se atualiza sozinho: abre e fecha a votação nos horários configurados e mostra as fotos novas.

**Como o totem se comporta**
- Teclado numérico na tela para o código do cartão (não abre o teclado do sistema).
- Depois do código, os 14 presépios aparecem numa tela só (Tradicional em cima, Temático embaixo). A lupa amplia a foto.
- **Confirmar voto** só libera com os dois escolhidos. Após registrar, mostra "Voto registrado!" e volta ao início em 6 segundos.
- Cartão já usado: "Código já utilizado" e volta ao início. Código errado ou de outro dia: aviso na própria tela.
- Se alguém largar a votação no meio, o tablet volta ao início sozinho após 90 segundos sem toque. O botão **Cancelar** também limpa tudo.
- Se o código for trocado no painel, cada tablet pede o novo código na próxima tentativa de voto.

> **Edital, itens 14, 15 e 15.1.** O edital fala em credenciamento com documento (nome, nascimento, CPF) e nascidos até 2018. Com os cartões, esse controle passa a ser da equipe na entrega. Por ser uma mudança no formato previsto, registre a decisão da Comissão Organizadora (item 23).

### Acesso ao painel

Endereço: `https://…/admin/` → senha definida em `SENHA_PAINEL` (seção 3, passo 5). Pode ser aberto em qualquer computador ou celular.

- A sessão dura 8 horas por navegador.
- **Trocar a senha**: altere `SENHA_PAINEL` nas propriedades do script. Todas as sessões abertas são encerradas na hora.
- Após 10 senhas erradas em sequência, o login fica bloqueado por 10 minutos.

---

### Cartões de votação

1. Painel → **Códigos** → escolha os dias (já vem preenchido com o período da votação) e a **quantidade por dia** → **Gerar códigos**. Gerar de novo para o mesmo dia **adiciona** cartões, sem invalidar os anteriores.
2. Na tabela, **Imprimir** abre uma folha A4 com 24 cartões por página, com o lettering do concurso, o código e o dia de validade. Imprima em "Tamanho real / 100%" e recorte nas linhas tracejadas. **CSV** exporta os códigos do dia para diagramar em outro programa (mesclagem de dados no InDesign, por exemplo).
3. No estande, entregue **um cartão por pessoa**, apenas do dia. A tabela mostra quantos foram usados e quantos restam por dia.
4. Guarde os cartões impressos com a equipe: quem tiver um código válido do dia consegue votar.

## 6. Cadastrar as fotografias

1. Painel → **Presépios** → **Enviar foto** em cada participante (JPG, PNG ou WebP; fotos HEIC do iPhone precisam ser exportadas como JPG).
2. O navegador gera duas versões (ampliada até 2400 px, sem cortes, e miniatura leve para os cards) e envia para a pasta do Drive criada na instalação, com compartilhamento "qualquer pessoa com o link".
3. O quadro à esquerda é a pré-visualização do card — todos têm a mesma área (proporção 4:5).
4. **Substituir foto** troca a imagem e manda a anterior para a lixeira do Drive; **Remover** volta ao placeholder "Foto do participante".
5. As setas ↑ ↓ mudam a ordem de exibição; "Restaurar ordem" volta para 01–07 / A–G. Descrição é opcional.

Se aparecer o erro de compartilhamento, a conta Google usada bloqueia links públicos (comum em contas de domínio com restrição) — instale a planilha numa conta que permita.

---

## 7. Configurar a votação

Painel → **Configurações** (horários sempre de Campo Grande):

| Campo | Uso |
|---|---|
| Abertura / Encerramento | Fora do período, os tablets mostram "Em breve" ou "Votação encerrada". Votos aceitos até o minuto anterior ao encerramento. |
| Horário diário (opcional) | Votação só no horário do Jardim de Natal (edital, item 13). Aceita virada da meia-noite (ex.: 18:00–00:30). Fora do horário o tablet mostra "Votação fechada agora". |
| Código da exposição | Recomendado — ver seção 5. |

**Texto do totem**: aviso que aparece na tela do código.
**Marcas**: lettering "Concurso de Presépios 2026" e marcas FCC + Prefeitura.

As alterações chegam aos tablets em até 1 minuto — não é preciso publicar de novo no GitHub.

---

## 8. Encerramento e resultado

1. Acompanhe em **Painel** (indicadores, gráficos, participações por dia, conferência participações = votos por categoria) e **Resultados** (classificação completa). Esses números só aparecem no painel.
2. **Exportar CSV**: resultado consolidado (categoria, posição, presépio, votos, percentual, empate), sem dado pessoal. Abre no Excel. A divulgação oficial é feita pela organização (edital, item 17).

**Colocações em destaque** no painel: 3 por categoria (edital, item 18). **Empates** recebem a mesma posição e são sinalizados; o sistema não aplica critério de desempate (casos omissos: Comissão Organizadora, item 23).

---

## 9. Privacidade (LGPD) e segurança

- **Nenhum dado pessoal é coletado**: o votante só digita o código do cartão. A planilha guarda o código, o dia, a hora e os dois votos.

**Acesso à planilha**: a planilha é a base oficial da votação. Mantenha-a compartilhada **somente** com quem precisa (de preferência só leitura). A aba *Participacoes* é protegida com aviso contra edição, e o **histórico de versões** do Google Planilhas registra qualquer alteração manual — útil para auditoria. Quem tem permissão de edição na planilha consegue alterar linhas manualmente, por isso restrinja esse acesso.

**Pendências da organização**: definir **base legal** e **prazo de retenção** dos dados (LGPD). Recomenda-se deixar a política de privacidade impressa no estande.

**Descarte ao fim do prazo**: exporte o CSV do resultado e exclua as linhas da aba *Participacoes* (ou a planilha inteira).

---

## 10. Identidade visual

- **Cores, fontes e ponto cruz**: bloco `@theme` em `src/app/globals.css` (único lugar para mudar a paleta). Linho `#fbf4ea`, vermelho `#b01c22`, oliva `#4c5218`, verde-pinheiro `#1d4a2a`, dourado `#e0a43a`.
- **Tipografia**: Bitter, servida junto com o site.
- **Bordados** em `public/brand/`: recortados dos cards oficiais com o fundo removido — não redesenhados. Substitua pelos arquivos finais no painel ou trocando os arquivos.
- **Compartilhamento**: `public/og-presepios.jpg` (1200×630); ícones em `src/app/icon.png`, `apple-icon.png`, `favicon.ico`.

---

## 11. Estrutura do projeto

```
planilha/Code.gs                  backend: regras, apuração, painel (colar no Apps Script da planilha)
.github/workflows/publicar.yml    build e publicação automática no GitHub Pages
src/app/                          páginas (/ = totem, /admin = painel)
src/components/totem/             totem de votação dos tablets
src/components/                   demais componentes (foto, ampliação, painel)
src/lib/cliente/                  conexão com a planilha (e modo demonstração) — roda no navegador
src/lib/                          datas/fuso, classificação, textos padrão
public/brand/                     recortes da identidade oficial
```

Comandos: `npm run dev` (teste) · `npm run build` (gera a pasta `out/`) · `npm run preview` (abre o `out/` localmente) · `npm run lint`.

---

## 12. Checklist antes de abrir a votação

- [ ] Planilha criada, `Code.gs` colado e `configurarPlanilha` executado
- [ ] `SENHA_PAINEL` definida
- [ ] Apps Script implantado como App da Web (Executar como: Eu · Acesso: Qualquer pessoa)
- [ ] `NEXT_PUBLIC_API_URL` no GitHub e site publicado pelo Actions (sem `NEXT_PUBLIC_DEMO_MODE`)
- [ ] 14 fotografias enviadas e aparecendo no site
- [ ] Abertura, encerramento e (se for o caso) horário diário configurados
- [ ] Cartões gerados e impressos para os 12 dias (10 a 21/12)
- [ ] Código da exposição definido e salvo nos dois tablets
- [ ] Tablets com o site na tela inicial, em tela cheia, travados (Acesso Guiado / Fixar tela) e na tomada
- [ ] Planilha compartilhada só com quem precisa
- [ ] Base legal e prazo de retenção definidos (LGPD)
- [ ] Um voto de teste completo em cada tablet com um cartão de hoje (depois, apague a linha de teste da aba *Participacoes*)
