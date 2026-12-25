# Leituras para a vida inteira

**Uma fila de 600 livros. Leia o primeiro número que ainda estiver em aberto.**

[**Abrir o painel interativo**](https://estante-leituras-600.longgala1024.chatgpt.site)　·　[Ver a fila e as 600 perguntas](LISTA.md)　·　[Lista pública de controle](https://github.com/antoniomoraes85/Leitura-de-Livros/issues/1)

O painel é privado. No celular, abra o link no navegador e, se solicitado, entre na conta do ChatGPT que criou o painel. Não é preciso baixar arquivos.

> **001　A morte de Ivan Ilitch**　·　Lev Tolstói
>
> Que escolha eu mudaria hoje se ninguém pudesse admirar meu sucesso?
>
> Guarde a resposta. O livro 600, *As intermitências da morte*, de José Saramago, volta a essa pergunta pelo caminho oposto.

## Como acompanhar

1. Em **Hoje**, continue o primeiro livro em aberto. Para registrar obras já lidas, procure cada uma em **Fila**, abra a ficha e toque em **Já li antes**.
2. Ao parar, toque em **Registrar sessão**. Basta informar a última página lida. Se quiser, acrescente os minutos, uma ideia e o ponto de retomada. Toque em **Salvar sessão**.
3. Ao terminar, toque em **Concluir livro** e confirme. A tela **Hoje** mostra a próxima obra da sequência.

**Privacidade** — O histórico fica no navegador e não sincroniza entre dispositivos. As marcações feitas na [lista do GitHub](https://github.com/antoniomoraes85/Leitura-de-Livros/issues/1) são públicas. A tela **Dados** permite importar essas conclusões. O painel não envia suas anotações ou seu progresso ao GitHub.

## O começo da fila

| Ordem | Livro | Por que agora |
|---:|---|---|
| 001 | A morte de Ivan Ilitch · Lev Tolstói | Começar pela escolha do que merece tempo. |
| 002 | O mundo assombrado pelos demônios · Carl Sagan | Distinguir uma crença convincente de uma afirmação bem sustentada. |
| 003 | História da sua vida e outros contos · Ted Chiang | Imaginar como a percepção do tempo altera nossas escolhas. |
| 004 | Pensando em sistemas · Donella H. Meadows | Identificar os ciclos e atrasos por trás de um comportamento. |
| 005 | Memórias póstumas de Brás Cubas · Machado de Assis | Examinar o interesse de quem conta a história. |
| 006 | A arte da pesquisa · Booth, Colomb e Williams | Transformar uma curiosidade em uma pergunta que interessa a alguém. |
| 007 | Em busca de sentido · Viktor E. Frankl | Voltar à questão do sentido diante de limites impostos. |
| 008 | O poder do pensamento matemático · Jordan Ellenberg | Procurar as observações que ficaram fora da amostra. |
| 009 | Vidas secas · Graciliano Ramos | Entender uma mesma situação pelos olhos de diferentes personagens. |
| 010 | Algoritmos para viver · Brian Christian e Tom Griffiths | Escolher entre testar outra opção e aproveitar o que já funciona. |
| 011 | Meditações · Marco Aurélio | Examinar o próprio julgamento diante de uma dificuldade. |
| 012 | O tecido do cosmo · Brian Greene | Retomar a pergunta de Chiang sobre o tempo pela física. |

[**Continuar na posição 013**](LISTA.md#livro-013)　·　[Guia de leitura e revisão](GUIA.md)

## Painel pessoal

**Já usava a versão baixada?** Abra a versão anterior no navegador em que fez os registros e escolha **Dados → Exportar JSON**. No [painel online](https://estante-leituras-600.longgala1024.chatgpt.site), use **Dados → Restaurar** e selecione o arquivo. Confira as quantidades antes de confirmar. A restauração substitui os dados do destino.

| Tela | Para que serve |
|---|---|
| Hoje | Retomar a leitura, registrar minutos e página, concluir e ver as revisões pendentes. |
| Fila | Pesquisar número, título, autor e tema sem alterar a sequência. Abrir fichas e marcar livros já lidos. |
| Caderno | Pesquisar notas e corrigir registros de sessões. |
| Dados | Ajustar a meta, importar marcações públicas, exportar e restaurar o histórico particular. |

**Uso offline** — [Baixe o arquivo HTML](https://github.com/antoniomoraes85/Leitura-de-Livros/raw/refs/heads/main/index.html) e abra a cópia no navegador. Para baixar se aparecer o código, use o botão de download na [página do arquivo](index.html). Apenas a importação do GitHub precisa de conexão nessa versão.

**Faça uma cópia em Dados antes de trocar de navegador ou aparelho, mover o arquivo ou limpar dados.** A versão online e a baixada guardam históricos separados. O JSON contém notas em texto aberto. Guarde-o fora do repositório.

## Manutenção

- [Catálogo em CSV](dados/livros.csv) · fonte da ordem, da autoria, do tema e da pergunta de cada obra.
- [Guia de manutenção](MANUTENCAO.md) · como acrescentar a posição 601 e preservar o histórico.
- [Código do painel](app/) · [Gerador](scripts/gerar.py) · [Testes](tests/painel.mjs)

A seleção é editorial. A posição expressa **prioridade de leitura**, considerando o que cada obra prepara para as próximas. Os temas servem para pesquisa. Não há filas paralelas nem prazos obrigatórios.
