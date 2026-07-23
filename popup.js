'use strict';

const BASE = 'https://padrepauloricardo.org/liturgia/';

const DIAS_SEMANA = [
  'Domingo', 'Segunda-feira', 'Terça-feira',
  'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'
];

const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/* Classes de cor usadas pelo site → variável CSS da fita */
const CORES = {
  green: 'var(--lit-verde)',
  red: 'var(--lit-vermelho)',
  white: 'var(--lit-branco)',
  purple: 'var(--lit-roxo)',
  violet: 'var(--lit-roxo)',
  pink: 'var(--lit-rosa)',
  rose: 'var(--lit-rosa)',
  gold: 'var(--lit-ouro)',
  black: 'var(--lit-preto)'
};

/* Palavras que indicam classificação da celebração → conector com travessão */
const CLASSIFICACOES = ['solenidade', 'festa', 'memoria', 'vigilia', 'oitava', 'comemoracao'];

/* Tempos litúrgicos → conector com preposição (gênero certo) */
const PREPOSICOES = {
  'tempo comum': 'do',
  'tempo pascal': 'do',
  'tempo do advento': 'do',
  'tempo do natal': 'do',
  'tempo da quaresma': 'do',
  'advento': 'do',
  'natal': 'do',
  'quaresma': 'da',
  'pascoa': 'da',
  'pentecostes': 'do'
};

/* ------------------------------------------------------------------ datas */

function semAcento(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Próxima ocorrência do dia da semana. Se hoje já for o dia, devolve hoje. */
function proximoDia(alvo, hoje = new Date()) {
  const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  d.setDate(d.getDate() + ((alvo - d.getDay() + 7) % 7));
  return d;
}

function paraUrl(data) {
  const dd = String(data.getDate()).padStart(2, '0');
  const mm = String(data.getMonth() + 1).padStart(2, '0');
  return `${dd}-${mm}-${data.getFullYear()}`;
}

function paraLeitura(data) {
  return `${String(data.getDate()).padStart(2, '0')} ${MESES_CURTOS[data.getMonth()]}`;
}

/* ------------------------------------------------------- montagem do texto */

function ehClassificacao(tipo) {
  return CLASSIFICACOES.some((palavra) => tipo.split(' ').includes(palavra));
}

function preposicaoDe(tipo) {
  if (PREPOSICOES[tipo]) return PREPOSICOES[tipo];
  if (tipo.startsWith('tempo')) return 'do';
  return null;
}

/**
 * Junta título e tipo com o conector que faz a frase soar certa:
 *   "17º Domingo"       + "Tempo Comum" → "17º Domingo do Tempo Comum"
 *   "São Tiago, Apóstolo" + "Festa"     → "São Tiago, Apóstolo - Festa"
 */
function montarTitulo(titulo, tipo, nomeDoDia) {
  const t = semAcento(tipo);
  let miolo = titulo;
  let aviso = '';

  const repetido = t.length > 3 && semAcento(titulo).includes(t);

  if (!tipo) {
    aviso = 'O site não trouxe o tempo/classificação deste dia. Confira antes de publicar.';
  } else if (repetido) {
    /* ex.: "Sábado da 16ª Semana do Tempo Comum" já contém "Tempo Comum" */
  } else if (ehClassificacao(t)) {
    miolo = `${titulo} - ${tipo}`;
  } else {
    const prep = preposicaoDe(t);
    if (prep) {
      miolo = `${titulo} ${prep} ${tipo}`;
    } else {
      miolo = `${titulo} - ${tipo}`;
      aviso = `“${tipo}” não está nas regras conhecidas. Usei travessão — revise a concordância.`;
    }
  }

  return { texto: `Santa Missa - ${miolo} | ${nomeDoDia}`, aviso };
}

/* ------------------------------------------------------------------ busca */

function primeiroTexto(escopo, seletor) {
  for (const el of escopo.querySelectorAll(seletor)) {
    const texto = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (texto) return { texto, el };
  }
  return null;
}

async function buscarLiturgia(data) {
  const url = BASE + paraUrl(data);

  let resposta;
  try {
    resposta = await fetch(url, { credentials: 'omit', cache: 'no-cache' });
  } catch {
    throw new Error('Não foi possível alcançar o padrepauloricardo.org. Verifique a conexão.');
  }

  if (!resposta.ok) {
    throw new Error(`O site respondeu com erro ${resposta.status} para ${paraUrl(data)}.`);
  }

  const doc = new DOMParser().parseFromString(await resposta.text(), 'text/html');
  const escopo = doc.querySelector('.liturgy-header-and-calendar') || doc;

  const titulo = primeiroTexto(escopo, '.liturgy-title');
  const tipo = primeiroTexto(escopo, '.liturgy-type');

  if (!titulo) {
    throw new Error('A liturgia deste dia não foi encontrada na página. O site pode ter mudado o layout.');
  }

  /* a cor litúrgica vem como classe extra no elemento do tipo (green, red, white…) */
  let cor = 'var(--linho-fraco)';
  if (tipo) {
    for (const classe of tipo.el.classList) {
      if (CORES[classe]) { cor = CORES[classe]; break; }
    }
  }

  return {
    titulo: titulo.texto,
    tipo: tipo ? tipo.texto : '',
    cor,
    url
  };
}

/* ------------------------------------------------------------------- cópia */

async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = texto;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

/* --------------------------------------------------------------------- ui */

const el = (id) => document.getElementById(id);

const ui = {
  vazio: el('vazio'),
  carregando: el('carregando'),
  erro: el('erro'),
  erroTexto: el('erro-texto'),
  resultado: el('resultado'),
  fita: el('fita'),
  texto: el('texto'),
  aviso: el('aviso'),
  fonte: el('fonte'),
  copiar: el('btn-copiar'),
  tentar: el('btn-tentar'),
  avisoCopia: el('aviso-copia'),
  campoData: el('campo-data'),
  botoes: [el('btn-sabado'), el('btn-domingo')]
};

let ultimaData = null;
let temporizadorAviso = null;

function mostrar(estado) {
  ui.vazio.hidden = estado !== 'vazio';
  ui.carregando.hidden = estado !== 'carregando';
  ui.erro.hidden = estado !== 'erro';
  ui.resultado.hidden = estado !== 'resultado';
}

function avisarCopia(mensagem) {
  ui.avisoCopia.textContent = mensagem;
  ui.avisoCopia.hidden = false;
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => { ui.avisoCopia.hidden = true; }, 1600);
}

async function gerar(data) {
  ultimaData = data;
  ui.botoes.forEach((b) => { b.disabled = true; });
  mostrar('carregando');

  try {
    const liturgia = await buscarLiturgia(data);
    const { texto, aviso } = montarTitulo(liturgia.titulo, liturgia.tipo, DIAS_SEMANA[data.getDay()]);

    ui.texto.textContent = texto;
    ui.fita.style.background = liturgia.cor;
    ui.fonte.textContent = paraUrl(data);
    ui.fonte.href = liturgia.url;
    ui.aviso.textContent = aviso;
    ui.aviso.hidden = !aviso;

    mostrar('resultado');
    avisarCopia(await copiar(texto) ? 'Copiado' : 'Não deu para copiar — use o botão');
  } catch (erro) {
    ui.erroTexto.textContent = erro.message;
    mostrar('erro');
  } finally {
    ui.botoes.forEach((b) => { b.disabled = false; });
  }
}

/* ------------------------------------------------------------- ligações */

ui.botoes.forEach((botao) => {
  const alvo = Number(botao.dataset.alvo);
  const data = proximoDia(alvo);
  botao.querySelector('.dia__data').textContent = paraLeitura(data);
  botao.addEventListener('click', () => gerar(proximoDia(alvo)));
});

ui.campoData.addEventListener('change', () => {
  const valor = ui.campoData.value;
  if (!valor) return;
  const [ano, mes, dia] = valor.split('-').map(Number);
  gerar(new Date(ano, mes - 1, dia));
});

ui.copiar.addEventListener('click', async () => {
  const ok = await copiar(ui.texto.textContent.trim());
  avisarCopia(ok ? 'Copiado' : 'Não deu para copiar');
});

ui.tentar.addEventListener('click', () => {
  if (ultimaData) gerar(ultimaData);
});

/* mantém o campo editável em texto puro, sem colar formatação */
ui.texto.addEventListener('paste', (evento) => {
  evento.preventDefault();
  const puro = (evento.clipboardData || window.clipboardData).getData('text');
  document.execCommand('insertText', false, puro.replace(/\s+/g, ' '));
});

mostrar('vazio');
