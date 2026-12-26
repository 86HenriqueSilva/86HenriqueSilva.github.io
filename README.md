# Site de carreira de Henrique Silva

Portfólio interativo: 190 formações viram pontos animados, e o visitante pode derrubar servidores simulados, testar um modelo de churn e consultar o currículo em SQL.

**Acesse:** https://86henriquesilva.github.io

## Tecnologias

- **TypeScript** nas animações e simulações, com Canvas 2D e sem framework
- **Node** para verificar os tipos e montar o site (esbuild)
- **Python** para treinar o modelo de churn e gerar os dados do simulador
- **SQLite** no navegador, com [sql.js](https://github.com/sql-js/sql.js) (licença em `assets/sql-js-LICENSE.txt`)
- **CSS** com tema claro e escuro, e **JSON** como formato dos dados

## Estrutura

| Arquivo | Função |
| --- | --- |
| `src/particulas.ts` | Palco de pontos. Cada cena é uma estratégia que define o destino de cada ponto |
| `src/coleta.ts` | Simulação da coleta e da auditoria do D.U.L.C.E. |
| `src/impressao.ts` | Simulação da recuperação de desastre do nvCUPS |
| `src/retrato.ts` | Retrato que se forma em pontos |
| `src/margem.ts` | Ponte de margem, com dados fictícios |
| `src/marca.ts` | Evolução da marca H.info |
| `src/churn.ts` | Simulador com o resultado real do modelo na base de teste |
| `src/consulta.ts` | Console SQL |
| `ferramentas/gerar_churn.py` | Treina o modelo e gera `dados/churn.json` |
| `assets/app.js` | Arquivo montado. Não edite: altere `src/` e monte de novo |

## Como montar

```bash
npm install
npm run montar
```

Para desenvolver com atualização automática, use `npm run desenvolver`.

## Acessibilidade

Quem pede menos movimento no sistema vê o site sem animações, com o mesmo conteúdo.

## Páginas de projeto

| Página | O que mostra |
|---|---|
| `dulce.html` | Sequência de processos do D.U.L.C.E. e teste de métodos contra o acaso |
| `aton.html` | Recuperação do servidor de coleta depois de três dias desligado |
| `nvcups.html` | Painel de demonstração do servidor de impressão, com dados fictícios |

Os dados do painel são gerados por `python3 ferramentas/gerar_painel_nvcups.py`.
