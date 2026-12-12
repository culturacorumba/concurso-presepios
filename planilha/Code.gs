/**
 * =====================================================================
 * CONCURSO DE PRESÉPIOS 2026 — Jardim de Natal de Corumbá
 * Backend em Google Planilha (Apps Script)
 *
 * O site (GitHub Pages) envia tudo para este script. Aqui ficam as regras:
 *   - votação por CPF: um voto por pessoa (edital 016/2026, item 14);
 *   - o CPF NÃO é gravado: a planilha guarda só um identificador cifrado
 *     (HMAC com o SEGREDO do script), que serve para barrar o segundo voto;
 *   - os votos feitos com cartões de código (10 e 11/12) continuam valendo e
 *     ficam na mesma aba Participacoes;
 *   - cada participação = um voto Tradicional e/ou um Temático, gravados juntos;
 *   - votos só no período (e horário diário, se configurado);
 *   - com "código da exposição" ativo, só os tablets configurados votam;
 *   - painel só com a senha da organização.
 *
 * Instalação: ver README (seção "Configurar a planilha").
 * =====================================================================
 */

const FUSO = 'America/Campo_Grande';
const ABA_PARTICIPACOES = 'Participacoes';
const ABA_PRESEPIOS = 'Presepios';
const ABA_CONFIG = 'Configuracoes';
const ABA_CODIGOS = 'Codigos';
const VALIDADE_SESSAO_HORAS = 8;

// ---------------------------------------------------------------------
// INSTALAÇÃO — rode uma vez pelo editor (menu ▶ Executar → configurarPlanilha)
// ---------------------------------------------------------------------
function configurarPlanilha() {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  planilha.setSpreadsheetTimeZone(FUSO);
  const props = PropertiesService.getScriptProperties();

  if (!props.getProperty('SEGREDO')) {
    props.setProperty('SEGREDO', Utilities.getUuid() + Utilities.getUuid());
  }

  // Participações
  let aba = planilha.getSheetByName(ABA_PARTICIPACOES);
  if (!aba) {
    aba = planilha.insertSheet(ABA_PARTICIPACOES);
    aba.getRange('A:E').setNumberFormat('@');
    aba.getRange(1, 1, 1, 5).setValues([['registrado_em', 'codigo', 'dia_do_codigo', 'voto_tradicional', 'voto_tematico']]);
    aba.setFrozenRows(1);
    aba.protect().setDescription('Participações — não editar manualmente').setWarningOnly(true);
  }

  // Códigos de votação
  aba = planilha.getSheetByName(ABA_CODIGOS);
  if (!aba) {
    aba = planilha.insertSheet(ABA_CODIGOS);
    aba.getRange('A:C').setNumberFormat('@');
    aba.getRange(1, 1, 1, 3).setValues([['codigo', 'dia', 'usado_em']]);
    aba.setFrozenRows(1);
    aba.protect().setDescription('Códigos — gerados pelo painel').setWarningOnly(true);
  }

  // Presépios
  aba = planilha.getSheetByName(ABA_PRESEPIOS);
  if (!aba) {
    aba = planilha.insertSheet(ABA_PRESEPIOS);
    aba.getRange('A:I').setNumberFormat('@');
    const linhas = [['id', 'categoria', 'codigo', 'ordem', 'descricao', 'foto_url', 'foto_path', 'foto_thumb_url', 'foto_thumb_path']];
    ['01', '02', '03', '04', '05', '06', '07'].forEach(function (c, i) {
      linhas.push(['tradicional-' + c, 'tradicional', c, String(i + 1), '', '', '', '', '']);
    });
    ['A', 'B', 'C', 'D', 'E', 'F', 'G'].forEach(function (c, i) {
      linhas.push(['tematico-' + c.toLowerCase(), 'tematico', c, String(i + 1), '', '', '', '', '']);
    });
    aba.getRange(1, 1, linhas.length, 9).setValues(linhas);
    aba.setFrozenRows(1);
  }

  // Configurações
  aba = planilha.getSheetByName(ABA_CONFIG);
  if (!aba) {
    aba = planilha.insertSheet(ABA_CONFIG);
    aba.getRange('A:B').setNumberFormat('@');
    aba.getRange(1, 1, 11, 2).setValues([
      ['chave', 'valor'],
      ['votacao_inicio', ''],
      ['votacao_fim', ''],
      ['horario_diario_inicio', ''],
      ['horario_diario_fim', ''],
      ['codigo_presencial', ''],
      ['ano_nascimento_maximo', '2018'], // edital 016/2026, item 15.1
      ['premiados_por_categoria', '3'], // edital 016/2026, item 18
      ['resultados_publicados', 'nao'],
      ['resultados_publicados_em', ''],
      ['marcas', '{}'],
    ]);
    aba.setFrozenRows(1);
  }

  // Pasta das fotografias no Drive
  if (!props.getProperty('PASTA_FOTOS')) {
    const pasta = DriveApp.createFolder('Concurso de Presépios 2026 — fotos do site');
    props.setProperty('PASTA_FOTOS', pasta.getId());
  }

  const primeira = planilha.getSheetByName('Página1') || planilha.getSheetByName('Sheet1');
  if (primeira && planilha.getSheets().length > 1 && primeira.getLastRow() === 0) planilha.deleteSheet(primeira);

  const temSenha = Boolean(props.getProperty('SENHA_PAINEL'));
  return temSenha
    ? 'Planilha configurada.'
    : 'Planilha configurada. Agora defina a senha do painel: Configurações do projeto → Propriedades do script → SENHA_PAINEL.';
}

// ---------------------------------------------------------------------
// ENTRADA
// ---------------------------------------------------------------------
function doGet() {
  return responder({ ok: true, servico: 'Concurso de Presépios 2026' });
}

function doPost(e) {
  var req;
  try {
    req = JSON.parse(e.postData.contents);
  } catch (_) {
    return responder({ erro: 'requisicao_invalida' });
  }
  var acao = ACOES[req && req.acao];
  if (!acao) return responder({ erro: 'acao_desconhecida' });
  try {
    return responder({ ok: true, dados: acao(req) });
  } catch (err) {
    if (err && err.codigo) return responder({ erro: err.codigo, mensagem: err.message });
    console.error(err);
    return responder({ erro: 'interno', mensagem: String((err && err.message) || err) });
  }
}

var ACOES = {
  // público
  dados: function () { return dadosPublicos(); },
  verificar: function (r) { return verificar(r.voto, r.tablet); },
  registrar: function (r) { return registrar(r.voto, r.tradicional, r.tematico, r.tablet); },
  resultado: function () { return resultadoPublico(); },
  // painel
  entrar: function (r) { return entrar(r.senha); },
  sessao: function (r) { exigirAdmin(r.token); return { ok: true }; },
  configuracao: function (r) { exigirAdmin(r.token); return configuracaoCompleta(); },
  salvarConfiguracao: function (r) { exigirAdmin(r.token); salvarConfiguracao(r.alteracao || {}); return null; },
  listarPresepios: function (r) { exigirAdmin(r.token); return lerPresepios(); },
  alterarPresepio: function (r) { exigirAdmin(r.token); alterarPresepio(r.id, r.alteracao || {}); return null; },
  enviarArquivo: function (r) { exigirAdmin(r.token); return enviarArquivo(r.nome, r.tipo, r.base64); },
  removerArquivos: function (r) { exigirAdmin(r.token); removerArquivos(r.caminhos || []); return null; },
  apuracao: function (r) { exigirAdmin(r.token); return apuracaoPainel(); },
  publicar: function (r) { exigirAdmin(r.token); return publicar(Boolean(r.publicar)); },
  gerarCodigos: function (r) { exigirAdmin(r.token); return gerarCodigos(r.de, r.ate, Number(r.porDia)); },
  resumoCodigos: function (r) { exigirAdmin(r.token); return resumoCodigos(); },
  listarCodigos: function (r) { exigirAdmin(r.token); return listarCodigos(r.dia); },
};

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function falha(codigo, mensagem) {
  var e = new Error(mensagem || codigo);
  e.codigo = codigo;
  throw e;
}

// ---------------------------------------------------------------------
// LEITURA DA PLANILHA
// ---------------------------------------------------------------------
function aba(nome) {
  var a = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nome);
  if (!a) falha('nao_configurado', 'Planilha não configurada: rode configurarPlanilha().');
  return a;
}

function lerConfigBruta() {
  var valores = aba(ABA_CONFIG).getDataRange().getValues();
  var c = {};
  for (var i = 1; i < valores.length; i++) {
    var chave = String(valores[i][0]);
    if (chave) c[chave] = valores[i][1] === null || valores[i][1] === undefined ? '' : String(valores[i][1]);
  }
  return c;
}

function gravarConfig(pares) {
  var a = aba(ABA_CONFIG);
  var valores = a.getDataRange().getValues();
  var linhaDe = {};
  for (var i = 1; i < valores.length; i++) linhaDe[String(valores[i][0])] = i + 1;
  Object.keys(pares).forEach(function (chave) {
    var v = pares[chave] === null || pares[chave] === undefined ? '' : String(pares[chave]);
    if (linhaDe[chave]) {
      a.getRange(linhaDe[chave], 2).setValue(v);
    } else {
      a.appendRow([chave, v]);
      linhaDe[chave] = a.getLastRow();
    }
  });
}

function numeroOuNulo(v) {
  if (v === '' || v === null || v === undefined) return null;
  var n = Number(v);
  return isNaN(n) ? null : n;
}
function textoOuNulo(v) {
  return v === '' || v === null || v === undefined ? null : String(v);
}
function jsonOu(v, padrao) {
  try { return v ? JSON.parse(v) : padrao; } catch (_) { return padrao; }
}

/** Textos ficam um por linha ("texto.regulamento", "texto.intro"...) para caber no limite de cada célula. */
function lerTextos(c) {
  var t = {};
  Object.keys(c).forEach(function (k) {
    if (k.indexOf('texto.') === 0 && c[k] !== '') t[k.slice(6)] = c[k];
  });
  return t;
}

function configuracaoPublica(c) {
  return {
    votacaoInicio: textoOuNulo(c.votacao_inicio),
    votacaoFim: textoOuNulo(c.votacao_fim),
    horarioDiarioInicio: textoOuNulo(c.horario_diario_inicio),
    horarioDiarioFim: textoOuNulo(c.horario_diario_fim),
    exigeCodigo: Boolean(String(c.codigo_presencial || '').trim()),
    anoNascimentoMaximo: numeroOuNulo(c.ano_nascimento_maximo),
    premiadosPorCategoria: numeroOuNulo(c.premiados_por_categoria) || 3,
    resultadosPublicados: c.resultados_publicados === 'sim',
    resultadosPublicadosEm: textoOuNulo(c.resultados_publicados_em),
    textos: lerTextos(c),
    marcas: jsonOu(c.marcas, {}),
  };
}

function configuracaoCompleta() {
  var c = lerConfigBruta();
  var pub = configuracaoPublica(c);
  pub.codigoPresencial = textoOuNulo(c.codigo_presencial);
  pub.limitePorOrigemHora = null;
  return pub;
}

function lerPresepios() {
  var v = aba(ABA_PRESEPIOS).getDataRange().getValues();
  var lista = [];
  for (var i = 1; i < v.length; i++) {
    if (!v[i][0]) continue;
    lista.push({
      id: String(v[i][0]),
      categoria: String(v[i][1]),
      codigo: String(v[i][2]),
      ordem: Number(v[i][3]) || 0,
      descricao: textoOuNulo(v[i][4]),
      fotoUrl: textoOuNulo(v[i][5]),
      fotoPath: textoOuNulo(v[i][6]),
      fotoThumbUrl: textoOuNulo(v[i][7]),
      fotoThumbPath: textoOuNulo(v[i][8]),
    });
  }
  var ordemCat = { tradicional: 0, tematico: 1 };
  lista.sort(function (a, b) {
    return ordemCat[a.categoria] - ordemCat[b.categoria] || a.ordem - b.ordem || (a.codigo < b.codigo ? -1 : 1);
  });
  return lista;
}

// ---------------------------------------------------------------------
// SITUAÇÃO DA VOTAÇÃO
// ---------------------------------------------------------------------
function minutos(hhmm) {
  var p = String(hhmm).split(':');
  return Number(p[0]) * 60 + Number(p[1]);
}

function situacao(c, agora) {
  agora = agora || new Date();
  var ini = c.votacao_inicio ? new Date(c.votacao_inicio).getTime() : NaN;
  var fim = c.votacao_fim ? new Date(c.votacao_fim).getTime() : NaN;
  if (isNaN(ini) || isNaN(fim) || agora.getTime() < ini) return 'em_breve';
  if (agora.getTime() >= fim) return c.resultados_publicados === 'sim' ? 'resultados' : 'encerrada';
  var hi = c.horario_diario_inicio, hf = c.horario_diario_fim;
  if (hi && hf && hi !== hf) {
    var m = minutos(Utilities.formatDate(agora, FUSO, 'HH:mm'));
    var a = minutos(hi), b = minutos(hf);
    var dentro = a < b ? m >= a && m < b : m >= a || m < b;
    if (!dentro) return 'pausada';
  }
  return 'aberta';
}

// ---------------------------------------------------------------------
// PÚBLICO
// ---------------------------------------------------------------------
function dadosPublicos() {
  var c = lerConfigBruta();
  return { situacao: situacao(c), configuracao: configuracaoPublica(c), presepios: lerPresepios() };
}

function somenteDigitos(v) {
  return String(v || '').replace(/\D/g, '');
}

function hoje() {
  return Utilities.formatDate(new Date(), FUSO, 'yyyy-MM-dd');
}

function segredo() {
  var s = PropertiesService.getScriptProperties().getProperty('SEGREDO');
  if (!s) falha('nao_configurado', 'Rode configurarPlanilha() antes de usar.');
  return s;
}

function hmacHex(texto) {
  var bytes = Utilities.computeHmacSha256Signature(texto, segredo());
  return bytes.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

/** Procura o código na aba Codigos. Retorna { linha, dia, usadoEm } ou null. */
function buscarCodigo(codigo) {
  var a = aba(ABA_CODIGOS);
  var n = a.getLastRow() - 1;
  if (n < 1) return null;
  var achado = a.getRange(2, 1, n, 1).createTextFinder(codigo).matchEntireCell(true).findNext();
  if (!achado) return null;
  var linha = achado.getRow();
  var v = a.getRange(linha, 1, 1, 3).getValues()[0];
  return { linha: linha, dia: String(v[1]), usadoEm: String(v[2] || '') };
}

/** Confere os dígitos verificadores do CPF. */
function cpfValido(cpf) {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
  for (var t = 9; t < 11; t++) {
    var soma = 0;
    for (var i = 0; i < t; i++) soma += Number(cpf.charAt(i)) * (t + 1 - i);
    var dv = ((soma * 10) % 11) % 10;
    if (dv !== Number(cpf.charAt(t))) return false;
  }
  return true;
}

/** Identificador irreversível do CPF (o número em si nunca vai para a planilha). */
function identificadorCpf(cpf) {
  return 'cpf-' + hmacHex('cpf:' + cpf).slice(0, 32);
}

function jaVotou(identificador) {
  var a = aba(ABA_PARTICIPACOES);
  var n = a.getLastRow() - 1;
  if (n < 1) return false;
  return Boolean(a.getRange(2, 2, n, 1).createTextFinder(identificador).matchEntireCell(true).findNext());
}

/**
 * Confere período, tablet e CPF.
 * Retorna { problema } ou { ok: true, codigo }.
 * Problemas: fora_do_periodo | tablet_nao_autorizado | cpf_invalido | cpf_usado
 */
function validarVoto(c, voto, tablet) {
  if (situacao(c) !== 'aberta') return { problema: 'fora_do_periodo' };
  var chave = String(c.codigo_presencial || '').trim().toUpperCase();
  if (chave && String(tablet || '').trim().toUpperCase() !== chave) return { problema: 'tablet_nao_autorizado' };
  var cpf = somenteDigitos(voto);
  if (!cpfValido(cpf)) return { problema: 'cpf_invalido' };
  var id = identificadorCpf(cpf);
  if (jaVotou(id)) return { problema: 'cpf_usado' };
  return { ok: true, codigo: id };
}

function verificar(voto, tablet) {
  var v = validarVoto(lerConfigBruta(), voto, tablet);
  if (v.problema) return v.dia ? { resultado: v.problema, dia: v.dia } : { resultado: v.problema };
  return { resultado: 'ok' };
}

function registrar(voto, tradicional, tematico, tablet) {
  // Uma gravação por vez: impede que o mesmo CPF vote duas vezes em paralelo.
  var trava = LockService.getScriptLock();
  if (!trava.tryLock(20000)) falha('ocupado', 'Muitas pessoas votando ao mesmo tempo. Tente novamente.');
  try {
    var v = validarVoto(lerConfigBruta(), voto, tablet);
    if (v.problema) return v.dia ? { resultado: v.problema, dia: v.dia } : { resultado: v.problema };
    var presepios = lerPresepios();
    // "nenhum" (ou vazio) = a pessoa preferiu não votar naquela categoria; grava a célula em branco.
    tradicional = (tradicional === 'nenhum' || !tradicional) ? '' : String(tradicional);
    tematico = (tematico === 'nenhum' || !tematico) ? '' : String(tematico);
    if (!tradicional && !tematico) return { resultado: 'voto_invalido' };
    var okT = !tradicional || presepios.some(function (p) { return p.id === tradicional && p.categoria === 'tradicional'; });
    var okM = !tematico || presepios.some(function (p) { return p.id === tematico && p.categoria === 'tematico'; });
    if (!okT || !okM) return { resultado: 'voto_invalido' };
    var agora = new Date().toISOString();
    aba(ABA_PARTICIPACOES).appendRow([agora, v.codigo, 'CPF', tradicional, tematico]);
    SpreadsheetApp.flush();
    return { resultado: 'registrada' };
  } finally {
    trava.releaseLock();
  }
}

// ---------------------------------------------------------------------
// CÓDIGOS DE VOTAÇÃO
// ---------------------------------------------------------------------
function codigoAleatorio() {
  // 8 números a partir de um identificador aleatório do Google (sem sequência previsível)
  var hex = Utilities.getUuid().replace(/-/g, '');
  var n = parseInt(hex.slice(0, 12), 16) % 100000000;
  var c = ('00000000' + n).slice(-8);
  return c.charAt(0) === '0' ? '1' + c.slice(1) : c; // nunca começa com zero (evita perder dígito no Excel)
}

function diasEntre(de, ate) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(de)) || !/^\d{4}-\d{2}-\d{2}$/.test(String(ate))) falha('datas_invalidas', 'Datas inválidas.');
  var dias = [];
  var d = new Date(de + 'T12:00:00Z');
  var fim = new Date(ate + 'T12:00:00Z');
  if (fim < d) falha('datas_invalidas', 'A data final precisa ser igual ou depois da inicial.');
  while (d <= fim) {
    dias.push(d.toISOString().slice(0, 10));
    d = new Date(d.getTime() + 86400000);
  }
  if (dias.length > 31) falha('datas_invalidas', 'Gere no máximo 31 dias de cada vez.');
  return dias;
}

function gerarCodigos(de, ate, porDia) {
  if (!(porDia >= 1 && porDia <= 3000)) falha('quantidade_invalida', 'Quantidade por dia entre 1 e 3000.');
  var dias = diasEntre(de, ate);
  var trava = LockService.getScriptLock();
  if (!trava.tryLock(30000)) falha('ocupado', 'Tente novamente em instantes.');
  try {
    var a = aba(ABA_CODIGOS);
    var n = a.getLastRow() - 1;
    var existentes = {};
    if (n > 0) a.getRange(2, 1, n, 1).getValues().forEach(function (l) { existentes[String(l[0])] = true; });
    var novas = [];
    dias.forEach(function (dia) {
      for (var i = 0; i < porDia; i++) {
        var c;
        do { c = codigoAleatorio(); } while (existentes[c]);
        existentes[c] = true;
        novas.push([c, dia, '']);
      }
    });
    a.getRange(a.getLastRow() + 1, 1, novas.length, 3).setValues(novas);
    SpreadsheetApp.flush();
    return { gerados: novas.length, dias: dias.length };
  } finally {
    trava.releaseLock();
  }
}

function resumoCodigos() {
  var a = aba(ABA_CODIGOS);
  var n = a.getLastRow() - 1;
  var por = {};
  if (n > 0) {
    a.getRange(2, 1, n, 3).getValues().forEach(function (l) {
      var dia = String(l[1]);
      if (!por[dia]) por[dia] = { dia: dia, total: 0, usados: 0 };
      por[dia].total++;
      if (l[2]) por[dia].usados++;
    });
  }
  return Object.keys(por).sort().map(function (d) { return por[d]; });
}

function listarCodigos(dia) {
  var a = aba(ABA_CODIGOS);
  var n = a.getLastRow() - 1;
  if (n < 1) return [];
  return a.getRange(2, 1, n, 3).getValues()
    .filter(function (l) { return String(l[1]) === String(dia); })
    .map(function (l) { return { codigo: String(l[0]), usado: Boolean(l[2]) }; });
}

function contagem() {
  var a = aba(ABA_PARTICIPACOES);
  var n = a.getLastRow() - 1;
  var votos = {};
  var linhas = n > 0 ? a.getRange(2, 1, n, 5).getValues() : [];
  linhas.forEach(function (l) {
    if (l[3]) votos[l[3]] = (votos[l[3]] || 0) + 1;
    if (l[4]) votos[l[4]] = (votos[l[4]] || 0) + 1;
  });
  return {
    totalParticipacoes: linhas.length,
    linhas: linhas,
    presepios: lerPresepios().map(function (p) {
      p.votos = votos[p.id] || 0;
      return p;
    }),
  };
}

function resultadoPublico() {
  if (situacao(lerConfigBruta()) !== 'resultados') return null;
  var r = contagem();
  return { totalParticipacoes: r.totalParticipacoes, presepios: r.presepios };
}

// ---------------------------------------------------------------------
// PAINEL
// ---------------------------------------------------------------------
function entrar(senha) {
  var cache = CacheService.getScriptCache();
  var tentativas = Number(cache.get('tentativas_login') || 0);
  if (tentativas >= 10) falha('bloqueado', 'Muitas tentativas. Aguarde 10 minutos.');
  var correta = PropertiesService.getScriptProperties().getProperty('SENHA_PAINEL');
  if (!correta) falha('sem_senha', 'Senha do painel não definida (SENHA_PAINEL nas propriedades do script).');
  if (String(senha || '') !== correta) {
    cache.put('tentativas_login', String(tentativas + 1), 600);
    falha('senha_incorreta', 'Senha incorreta.');
  }
  var validade = Date.now() + VALIDADE_SESSAO_HORAS * 3600 * 1000;
  return { token: validade + '.' + assinatura(validade) };
}

function assinatura(validade) {
  var senha = PropertiesService.getScriptProperties().getProperty('SENHA_PAINEL') || '';
  return hmacHex('painel:' + validade + ':' + hmacHex('senha:' + senha));
}

function exigirAdmin(token) {
  var partes = String(token || '').split('.');
  var validade = Number(partes[0]);
  if (!validade || validade < Date.now() || partes[1] !== assinatura(validade)) {
    falha('nao_autorizado', 'Sessão expirada ou inválida. Entre novamente.');
  }
}

function salvarConfiguracao(a) {
  var pares = {};
  var mapa = {
    votacaoInicio: 'votacao_inicio',
    votacaoFim: 'votacao_fim',
    horarioDiarioInicio: 'horario_diario_inicio',
    horarioDiarioFim: 'horario_diario_fim',
    codigoPresencial: 'codigo_presencial',
    anoNascimentoMaximo: 'ano_nascimento_maximo',
    premiadosPorCategoria: 'premiados_por_categoria',
  };
  Object.keys(mapa).forEach(function (k) {
    if (Object.prototype.hasOwnProperty.call(a, k)) pares[mapa[k]] = a[k];
  });
  if (a.votacaoInicio && a.votacaoFim && new Date(a.votacaoFim) <= new Date(a.votacaoInicio)) {
    falha('periodo_invalido', 'O encerramento precisa ser depois da abertura.');
  }
  if (a.textos) {
    Object.keys(a.textos).forEach(function (k) {
      pares['texto.' + k] = String(a.textos[k] || '').slice(0, 45000);
    });
  }
  if (a.marcas) {
    var atuais = jsonOu(lerConfigBruta().marcas, {});
    Object.keys(a.marcas).forEach(function (k) { atuais[k] = a.marcas[k]; });
    pares.marcas = JSON.stringify(atuais);
  }
  gravarConfig(pares);
}

function alterarPresepio(id, a) {
  var sheet = aba(ABA_PRESEPIOS);
  var v = sheet.getDataRange().getValues();
  var colunas = { descricao: 5, fotoUrl: 6, fotoPath: 7, fotoThumbUrl: 8, fotoThumbPath: 9, ordem: 4 };
  for (var i = 1; i < v.length; i++) {
    if (String(v[i][0]) === String(id)) {
      Object.keys(colunas).forEach(function (k) {
        if (Object.prototype.hasOwnProperty.call(a, k)) {
          sheet.getRange(i + 1, colunas[k]).setValue(a[k] === null || a[k] === undefined ? '' : String(a[k]));
        }
      });
      return;
    }
  }
  falha('nao_encontrado', 'Presépio não encontrado.');
}

function enviarArquivo(nome, tipo, base64) {
  if (['image/jpeg', 'image/png', 'image/webp'].indexOf(tipo) < 0) falha('tipo_invalido', 'Envie JPG, PNG ou WebP.');
  var pasta = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('PASTA_FOTOS'));
  var blob = Utilities.newBlob(Utilities.base64Decode(base64), tipo, String(nome || 'imagem').replace(/[\/\\]/g, '-'));
  var arquivo = pasta.createFile(blob);
  try {
    arquivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (e) {
    arquivo.setTrashed(true);
    falha('compartilhamento', 'O Google Drive desta conta não permite compartilhar por link. Use uma conta que permita (ver README).');
  }
  return { url: 'https://lh3.googleusercontent.com/d/' + arquivo.getId(), caminho: arquivo.getId() };
}

function removerArquivos(ids) {
  ids.forEach(function (id) {
    try { DriveApp.getFileById(id).setTrashed(true); } catch (_) {}
  });
}

function apuracaoPainel() {
  var c = lerConfigBruta();
  var r = contagem();
  var porDia = {};
  r.linhas.forEach(function (l) {
    var dia = Utilities.formatDate(new Date(l[0]), FUSO, 'yyyy-MM-dd');
    porDia[dia] = (porDia[dia] || 0) + 1;
  });
  return {
    situacao: situacao(c),
    totalParticipacoes: r.totalParticipacoes,
    presepios: r.presepios,
    porDia: Object.keys(porDia).sort().map(function (d) { return { dia: d, total: porDia[d] }; }),
  };
}

function publicar(sim) {
  var c = lerConfigBruta();
  if (sim) {
    var s = situacao(c);
    if (s !== 'encerrada' && s !== 'resultados') return 'antes_do_encerramento';
    gravarConfig({ resultados_publicados: 'sim', resultados_publicados_em: new Date().toISOString() });
    return 'publicado';
  }
  gravarConfig({ resultados_publicados: 'nao', resultados_publicados_em: '' });
  return 'retirado';
}
