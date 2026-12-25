# Como ampliar a fila

[Início](README.md) · [Fonte](dados/livros.csv) · [Controle](https://github.com/antoniomoraes85/Leitura-de-Livros/issues/1)

O número de ordem identifica o livro no painel e na lista pública. Mantenha os números existentes. Antes de trocar de versão, guarde a cópia JSON gerada em **Dados**.

1. Procure título, título original e autoria no CSV para evitar cadastrar outra tradução da mesma obra.
2. Acrescente uma linha no final de `dados/livros.csv`, em UTF-8. Use o próximo inteiro e os campos título, autor, tema e uma pergunta específica. Delimite os textos com aspas duplas, especialmente se houver vírgulas.
3. Gere e valide os arquivos na raiz do repositório. O gerador usa Python 3.9+ e a biblioteca padrão. O teste de lógica usa Node.js 20+.
4. Atualize a contagem e a apresentação no README, se necessário. Faça o commit das fontes e dos arquivos gerados juntos.
5. Edite o corpo da [issue de controle](https://github.com/antoniomoraes85/Leitura-de-Livros/issues/1). Cole apenas as novas caixas no final, sem substituir marcações existentes. Use o número da primeira posição acrescentada no último comando abaixo.
6. Para atualizar o [painel privado](https://estante-leituras-600.longgala1024.chatgpt.site), publique o novo `index.html` em `dist/index.html` no mesmo projeto do site. Um commit no GitHub não atualiza o site automaticamente. Mantenha o mesmo endereço para preservar o acesso ao histórico do navegador. Para a versão offline, baixe o HTML atualizado e restaure sua cópia em **Dados** se necessário.

```sh
python3 scripts/gerar.py
python3 scripts/gerar.py --check
node tests/painel.mjs
python3 scripts/gerar.py --caixas 601
```

A geração local não grava na conta do GitHub. O CSV é a fonte da ordem. A lista pública é a fonte das marcações públicas. O painel importa apenas conclusões e só aceita uma lista com a mesma ordem, títulos e autorias. Desmarcar no GitHub não apaga dados locais. Para corrigir uma conclusão local, abra **Fila**, selecione o livro e escolha **Reabrir livro**.

A restauração verifica se a sequência de títulos da cópia é o início da fila atual. Alterar nomes ou posições pode exigir migração dos dados. A extensão pelo final mantém as cópias compatíveis.

## Estrutura

| Caminho | Função |
|---|---|
| `dados/livros.csv` | Uma linha por obra. |
| `dados/paginas.json` | Por título, total do PDF, última página do texto, abertura, inícios dos capítulos e página de encerramento opcional. |
| `app/` | HTML, CSS e JavaScript de origem. |
| `scripts/gerar.py` | Validação e geração local de LISTA.md e index.html. |
| `tests/painel.mjs` | Teste em memória com armazenamento e resposta do GitHub simulados. |
| `LISTA.md` | Fila completa com perguntas para leitura no GitHub. |
| `index.html` | Painel autônomo para abrir no navegador. |

Não faça commit de PDFs, anotações ou cópias pessoais. O arquivo `.gitignore` cobre os nomes de backup usados pelo painel, mas não protege arquivos enviados pela interface web.
