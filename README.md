# Título da Live — Santa Missa

Extensão de Chrome que monta o título da transmissão a partir da liturgia do dia
publicada em `padrepauloricardo.org/liturgia` e já deixa o texto no Ctrl+V.

## Instalar

1. Abra `chrome://extensions`
2. Ligue o **Modo do desenvolvedor** (canto superior direito)
3. **Carregar sem compactação** → selecione esta pasta
4. Fixe a extensão na barra clicando no ícone de peça de quebra-cabeça

Para atualizar depois de mexer no código, é só clicar no botão de recarregar do
cartão da extensão em `chrome://extensions`.

## Como funciona

- **Sábado / Domingo** buscam a próxima ocorrência do dia. Se hoje já for sábado,
  "Sábado" usa hoje mesmo.
- **Outra data** abre um calendário, para Natal, Corpus Christi e afins. O dia da
  semana no fim do título acompanha a data escolhida.
- Ao gerar, o título já vai para a área de transferência e aparece o aviso
  "Copiado". O texto do cartão é editável: mexa nele e clique em **Copiar** de novo.
- A fita colorida na lateral do cartão é a cor litúrgica real daquele dia,
  lida da página. Verde é tempo comum, vermelho é mártir, roxo é Quaresma ou
  Advento, branco é festa do Senhor ou de santo não mártir.

## Regra de montagem do título

O site entrega dois pedaços: o **título** ("17º Domingo") e o **tipo**
("Tempo Comum" ou "Festa"). O conector muda conforme o segundo pedaço:

| Tipo do site | Conector | Resultado |
|---|---|---|
| Tempo Comum, Tempo Pascal, Advento, Quaresma… | preposição | `17º Domingo do Tempo Comum` |
| Solenidade, Festa, Memória, Vigília, Oitava | travessão | `São Tiago, Apóstolo - Festa` |
| Já repetido dentro do título | nenhum | `Sábado da 16ª Semana do Tempo Comum` |
| Qualquer outra coisa | travessão + aviso | revise antes de publicar |

Esse último caso mostra um aviso em dourado embaixo do título, avisando que a
concordância não foi verificada.

## Manutenção

As duas coisas que podem quebrar com o tempo:

- **Os seletores.** A extensão procura `.liturgy-title` e `.liturgy-type` dentro
  de `.liturgy-header-and-calendar`. Se o site mudar o HTML, aparece o erro
  "A liturgia deste dia não foi encontrada". Conserto em `popup.js`, função
  `buscarLiturgia`.
- **Nomes de tempos litúrgicos.** Confira em dezembro e na Quaresma se o site
  escreve "Advento" ou "Tempo do Advento" — a primeira forma sai melhor no
  título. As listas ficam no topo do `popup.js`, em `PREPOSICOES` e
  `CLASSIFICACOES`, e são fáceis de ajustar.

A extensão só tem permissão para `padrepauloricardo.org` e não guarda nada.
# paroquia
