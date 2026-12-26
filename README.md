# Site de carreira de Henrique Silva

Portfólio interativo: as formações viram um gráfico navegável, e o currículo pode ser consultado em SQL, com SQLite rodando no navegador.

**Acesse:** https://86henriquesilva.github.io

## Tecnologias

- HTML, CSS e JavaScript puros, sem framework e sem etapa de build
- SQLite no navegador com [sql.js](https://github.com/sql-js/sql.js) (licença em `assets/sql-js-LICENSE.txt`)
- Dados em JSON

## Estrutura

| Arquivo | Função |
| --- | --- |
| `index.html` | Conteúdo e seções da página |
| `assets/estilo.css` | Aparência, com tema claro e escuro |
| `assets/app.js` | Gráfico, console SQL, tecnologias e busca |
| `dados/certificados.json` | Formações, só com campos públicos |

O código usa três padrões: **Repositório** (carga dos dados), **Observador** (filtro por área) e **Fachada** (acesso ao SQLite). Os comentários em `app.js` explicam cada um.

## Como rodar localmente

```bash
python3 -m http.server 8000
```

Depois, abra `http://localhost:8000`. Abrir o `index.html` direto não funciona, porque o navegador bloqueia a leitura do JSON.

## Como incluir uma formação

Adicione uma linha em `dados/certificados.json`. Gráfico, busca, contagens e consultas se atualizam sozinhos.
