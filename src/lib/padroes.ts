import { asset } from "./base";
import type { Configuracao, Marcas, Textos } from "./tipos";

/**
 * Textos iniciais. Todos podem ser substituídos pelo painel administrativo
 * (Configurações → Textos). Campo apagado no painel volta a este padrão.
 */
export const TEXTOS_PADRAO: Textos = {
  intro:
    "A tradição e a criatividade fazem parte da magia do Natal. Conheça os presépios participantes e vote nos seus favoritos!",
  periodoTexto: "",
  avisoPrivacidade: "O CPF serve só para garantir um voto por pessoa. O número não fica gravado: a planilha guarda apenas um código cifrado.",
  contatoEmail: "cultura.corumba@corumba.ms.gov.br",
  contatoWhatsapp: "(67) 9933-8351",
  endereco: "Rua Dom Aquino Corrêa, 1019, 2º piso, fundos (prédio do CAC), Centro — Corumbá/MS",
  instagram: "@cultura.corumba",

  sobre: `## Concurso de Presépios 2026

O Concurso de Presépios 2026 é realizado pela Prefeitura Municipal de Corumbá, por meio da Fundação da Cultura de Corumbá, com o objetivo de fomentar os setores criativos e estimular as vivências dos festejos natalinos.

O concurso tem duas categorias — **Presépio Tradicional** e **Presépio Temático** — com sete presépios em cada uma. Os presépios ficam expostos no estande do Jardim de Natal 2026, e a escolha dos vencedores é feita por votação popular.

## Jardim de Natal 2026

Jardim de Natal de Corumbá, de 10 a 27 de dezembro de 2026.

## Realização

Fundação da Cultura de Corumbá — FCC
Prefeitura Municipal de Corumbá`,

  privacidade: `## Política de privacidade da votação popular

> **Rascunho para revisão da Fundação da Cultura de Corumbá.** Os itens marcados como [A DEFINIR] devem ser preenchidos pela organização (finalidade, base legal e prazo de retenção) antes da abertura da votação. Edite este texto em Painel → Configurações → Textos.

### Quem é o responsável

Fundação da Cultura de Corumbá (FCC), com a Prefeitura Municipal de Corumbá. Contato: cultura.corumba@corumba.ms.gov.br.

### Quais dados coletamos

- **CPF** — guardado de forma codificada (código irreversível gerado a partir do número). O número do CPF em texto não fica armazenado.
- **Data de nascimento** — para conferir a regra de idade do regulamento.
- **Data e horário da participação**, para auditoria da votação.

Não pedimos nome, e-mail, telefone, endereço, senha nem criação de conta.

### Para que usamos

Exclusivamente para garantir que cada pessoa participe uma única vez da votação popular do Concurso de Presépios 2026 e para permitir a conferência do resultado.

Base legal: [A DEFINIR pela FCC].

### O que não fazemos

- Não exibimos CPF ou data de nascimento em páginas públicas, resultados, classificações ou exportações.
- Não compartilhamos os dados com terceiros, nem os usamos para outra finalidade.
- A conferência do CPF é apenas da estrutura do número (dígitos verificadores) e não representa confirmação oficial de identidade.

### Por quanto tempo guardamos

Prazo de retenção: [A DEFINIR pela FCC]. Após esse prazo, os registros são eliminados.

### Seus direitos

Você pode solicitar informações sobre o tratamento dos seus dados pelo e-mail cultura.corumba@corumba.ms.gov.br, nos termos da Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018).`,

  regulamento: `## EDITAL Nº 016/2026 — CONCURSO DE PRESÉPIOS

A Diretora-Presidente da Fundação da Cultura de Corumbá – FCC, no uso de suas atribuições legais, torna público o Edital do Concurso de Presépios 2026.

### I – Do objetivo

1. A Prefeitura Municipal de Corumbá, por meio da Fundação da Cultura de Corumbá, torna público o Edital do Concurso de Presépios 2026, com o objetivo de fomentar os setores criativos e estimular as vivências dos festejos natalinos.

### II – Da participação

2. Poderá participar do Concurso de Presépios 2026 qualquer pessoa com idade superior a 18 anos, residente em Corumbá, exceto aquelas que sejam servidoras da Fundação da Cultura de Corumbá ou parentes das mesmas em até segundo grau.

### III – Das categorias

3. O Concurso de Presépios 2026 contará com duas categorias, sendo elas PRESÉPIO TRADICIONAL e PRESÉPIO TEMÁTICO e as composições devem ser inscritas sob a seguinte premissa:

I – CATEGORIA PRESÉPIO TRADICIONAL: enquadram-se os presépios que contenham imagens sacras, com apresentação dos elementos tradicionalmente utilizados, tendo como composição mínima as figuras de Maria, José e Menino Jesus e como composição máxima os três elementos obrigatórios acrescendo-se da representação opcional dos três Reis Magos, dois Pastores, o Anjo da Anunciação, a Estrela-Guia e alguns animais.

II – CATEGORIA PRESÉPIO TEMÁTICO: enquadram-se os presépios cujas propostas estejam relacionadas a temas diversos e/ou a ressignificação imagética da Sagrada Família e/ou da composição dos elementos tradicionais dos presépios (personagens e ambientação).

3.1. É permitida a utilização de imagens manufaturadas ou industrializadas para as duas categorias, desde que todo o contexto cenográfico seja artesanal.

3.2. Para fins de enquadramento em uma das categorias, não haverá distinção entre as técnicas e/ou materiais utilizados para a confecção dos presépios e suas cenografias, desde que seja possível identificar, com clareza, que houve fazer artesanal para a composição do conjunto concorrente.

3.3. A utilização de elementos luminosos é facultativa para as duas categorias, sendo de responsabilidade do titular da inscrição a providência de adaptadores, extensões e qualquer outro equipamento que deverá, obrigatoriamente, seguir os padrões de segurança estabelecidos no Brasil.

3.4. A reposição de materiais eletrônicos ou a recuperação de algum dano ocorrido com o presépio concorrente será de responsabilidade exclusiva dos responsáveis pelo item.

3.5. Não será permitida a alteração da configuração do presépio ou o acréscimo de itens no mesmo, após o primeiro dia de exposição do concurso.

4. Cada concorrente poderá se inscrever em apenas uma das categorias, sendo passível de eliminação em caso de inscrição dupla.

4.1. A pessoa interessada em concorrer deverá, no ato da inscrição, informar em qual categoria está inscrevendo seu presépio.

4.2. Serão aceitas apenas sete (7) inscrições para cada categoria.

### IV – Das inscrições

5. As inscrições serão gratuitas e poderão ser feitas do dia 26 de novembro ao dia 03 de dezembro, na sede da Fundação da Cultura de Corumbá (Rua Dom Aquino Corrêa, 1019, 2º piso, fundos, prédio do CAC, Bairro Centro), das 08h às 13h, exceto aos finais de semana e feriados.

5.1. Considerando-se o limite de número de concorrentes por categoria, as inscrições poderão ser encerradas antes do prazo estabelecido no caput.

6. No ato da inscrição deverão ser entregues os seguintes documentos:

- a) Ficha de inscrição assinada – modelo fornecido pela FCC;
- b) Documento de identidade oficial com foto – Carteira de Identidade Nacional (CIN) ou RG ou Carteira Nacional de Habilitação (CNH);
- c) CPF;
- d) Comprovante de residência atual (emissão referente aos meses de outubro, novembro ou dezembro), legível, do responsável pela inscrição, acompanhada de declaração de residência, caso não possua;
- e) Comprovante de conta bancária em nome da pessoa responsável pela inscrição – dados bancários: nome do banco, agência, número da conta corrente ou poupança (não serão aceitas conta salário, conta de recebimento de benefícios ou conta conjunta em que o titular não seja a pessoa inscrita);
- f) Certidão Negativa de Débitos de Tributos Municipais ou Certidão Positiva com Efeitos de Negativa;
- g) Declaração de autorização do uso de imagem, som, voz em qualquer rede social, site, devidamente preenchida e assinada.

### V – Da forma de apresentação, entrega e retirada

7. Os Presépios concorrentes deverão ser entregues, pela pessoa inscrita, no espaço de exposição (estande), no dia 10 de dezembro, das 12h às 15h, acompanhando a distribuição feita pela equipe de organização do Concurso, por categoria.

7.1. O conjunto do presépio concorrente poderá ter, no máximo, as seguintes medidas: 80cm de altura, tendo a base com limitação de 50cm de largura x 50cm de profundidade e caso a mesma tenha formato que não seja quadrado, deverá considerar o lado de maior tamanho.

7.2. Não será permitida a modificação da composição do presépio, com acréscimo ou retirada de elementos, durante a exposição, salvo em caso excepcional de dano causado ao conjunto e que não seja possível reparar com os mesmos componentes.

8. Os presépios ficarão expostos no estande do Jardim de Natal do dia 10 ao dia 22 de dezembro de 2026, para visitação e apreciação da comunidade e, durante os dias estipulados no item 13, ocorrerá a realização de Votação Popular.

9. Os presépios concorrentes, premiados ou não, deverão ser retirados do local de exposição, pelo responsável/inscrito, apenas no dia 22 de dezembro de 2026, após a liberação da equipe de organização do evento, findada a programação oficial do evento.

10. A Fundação da Cultura não se responsabiliza pelos presépios que não forem retirados após período estipulado no item 10 deste edital.

### VI – Do formato da votação e do resultado

11. A escolha dos presépios vencedores se dará por meio de votação popular.

12. A votação popular do Concurso de Presépios 2026 será realizada APENAS de forma presencial, mediante a visitação da exposição, do dia 10 ao dia 21 de dezembro de 2026.

13. A votação estará disponível à população durante o período de exposição dos presépios, no limite de horário de abertura e encerramento das atividades do Jardim de Natal, conforme estabelecido pela organização e informado aos concorrentes.

14. Cada pessoa poderá se credenciar para votar apenas uma única vez.

15. A pessoa interessada em votar deverá apresentar documento de identificação que contenha nome completo, data de nascimento e número de CPF.

15.1. Somente poderão votar pessoas nascidas até o ano de 2018.

16. O cômputo geral da votação popular ocorrerá no dia 22 de dezembro, com início às 17h, podendo ser necessário o fechamento da visitação ao espaço de exposição dos presépios enquanto os votos forem contabilizados.

16.1. Poderão ser realizadas contagens parciais, diárias ou não, a critério da organização do concurso, sendo informado aos participantes se e quando isso irá ocorrer.

17. O resultado das votações será anunciado no término do cômputo dos votos e disponibilizado nas mídias eletrônicas da FCC (@cultura.corumba) e a entrega de premiação simbólica será agendada com os três premiados de cada categoria, preferencialmente para o dia 22 de dezembro.

### VII – Da premiação

18. Serão premiados os três primeiros colocados de cada categoria, somando o valor total de R$ 10.200,00 (dez mil e duzentos reais) de premiação, sendo o total de R$ 5.100,00 (cinco mil e cem reais) para cada uma delas, distribuídos da seguinte maneira:

I – Na Categoria Presépio Tradicional:

- a) O concorrente que conseguir o maior número de votos válidos atingirá a primeira colocação e receberá R$ 2.000,00 (dois mil reais) de premiação;
- b) O concorrente que conseguir o segundo maior número de votos válidos atingirá a segunda colocação e receberá R$ 1.700,00 (mil e setecentos reais) de premiação;
- c) O concorrente que conseguir o terceiro maior número de votos válidos atingirá a terceira colocação e receberá R$ 1.400,00 (mil e quatrocentos reais) de premiação.

II – Na Categoria Presépio Temático:

- a) O concorrente que conseguir o maior número de votos válidos atingirá a primeira colocação e receberá R$ 2.000,00 (dois mil reais) de premiação;
- b) O concorrente que conseguir o segundo maior número de votos válidos atingirá a segunda colocação e receberá R$ 1.700,00 (mil e setecentos reais) de premiação;
- c) O concorrente que conseguir o terceiro maior número de votos válidos atingirá a terceira colocação e receberá R$ 1.400,00 (mil e quatrocentos reais) de premiação.

19. Os prêmios serão pagos em parcela única, em até 60 (sessenta) dias, após a realização do concurso, através de depósito na conta bancária indicada pelo candidato no momento de sua inscrição.

### VIII – Das disposições finais

20. Os recursos e questionamentos contra os termos deste edital deverão ser enviados por e-mail, por escrito, com a devida identificação do reclamante, até o prazo de dois dias úteis após a publicação do presente instrumento no Diário Oficial de Corumbá.

20.1. O endereço eletrônico para o qual deverá ser enviado o recurso ou questionamento é cultura.corumba@gmail.com.

21. Fica a Fundação da Cultura de Corumbá isenta do translado dos presépios até o local do evento e também do seu retorno.

22. Quaisquer informações preliminares poderão ser obtidas pelo Whatsapp (67) 99336-8351, ou procurando a sede da Fundação da Cultura de Corumbá.

23. Os casos omissos neste regulamento serão resolvidos pela Comissão Organizadora.

Corumbá – MS, 17 de novembro de 2026.

Wanessa Pereira Rodrigues
Diretora-Presidente
Fundação da Cultura de Corumbá
Portaria "P" nº 770, de 02 de outubro de 2025`,
};

export const MARCAS_PADRAO: Marcas = {
  cabecalhoUrl: null,
  tituloUrl: null,
  ilustracaoUrl: null,
  rodapeUrl: null,
};

/** Arquivos que acompanham o projeto (recortes dos cards oficiais). */
export const MARCAS_ARQUIVO = {
  cabecalho: { src: asset("/brand/jardim-titulo.webp"), w: 560, h: 294 },
  titulo: { src: asset("/brand/titulo-concurso.webp"), w: 1100, h: 371 },
  ilustracao: { src: asset("/brand/presepio-cena.webp"), w: 820, h: 585 },
  rodape: { src: asset("/brand/marcas-fcc-prefeitura.webp"), w: 700, h: 142 },
};

export function mesclarTextos(t: Partial<Textos> | null | undefined): Textos {
  const out = { ...TEXTOS_PADRAO };
  if (t) {
    for (const k of Object.keys(TEXTOS_PADRAO) as (keyof Textos)[]) {
      const v = t[k];
      if (typeof v === "string" && v.trim() !== "") out[k] = v;
      // periodoTexto pode ficar vazio de propósito
      if (k === "periodoTexto" && typeof v === "string") out[k] = v;
    }
  }
  return out;
}

export function configuracaoVazia(): Configuracao {
  return {
    votacaoInicio: null,
    votacaoFim: null,
    horarioDiarioInicio: null,
    horarioDiarioFim: null,
    codigoPresencial: null,
    exigeCodigo: false,
    anoNascimentoMaximo: 2018,
    limitePorOrigemHora: null,
    premiadosPorCategoria: 3,
    resultadosPublicados: false,
    resultadosPublicadosEm: null,
    textos: { ...TEXTOS_PADRAO },
    marcas: { ...MARCAS_PADRAO },
  };
}
