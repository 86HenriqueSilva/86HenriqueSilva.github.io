# Site de carreira de Henrique Silva

**Acesse:** https://86henriquesilva.github.io

Comecei consertando nobreak, e o site conta essa história: o visitante corta a energia da página e ela continua. Depois monta meu currículo para a vaga que quiser, acompanha a trajetória, vê as rotinas automáticas de um hospital e testa visão computacional no próprio navegador.

## O que tem por dentro

- **TypeScript** sem framework, com Canvas 2D, SVG, Web Audio e câmera
- **Service worker**: depois da primeira visita, o site abre sem internet
- **CSS** com fontes variáveis locais, tema claro e escuro e transição entre páginas
- **Node** para verificar os tipos e montar (esbuild)
- **Python** para treinar o modelo de cancelamento e gerar os dados de demonstração

## Estrutura

| Arquivo | Função |
| --- | --- |
| `src/energia.ts` | Abertura com a rede elétrica e a bateria, e cópia local do site |
| `src/trajetoria.ts` | Linha contínua que muda de forma em cada fase da carreira |
| `src/rotinas.ts` | Relógio das rotinas automáticas do nvCUPS |
| `src/avisos.ts` | Simulação do dia de avisos sonoros do hospital |
| `src/visao.ts` | Sobel, LBP e histogramas, sem biblioteca |
| `src/particulas.ts` | Formações em pontos. Cada cena define o destino de cada ponto |
| `src/coleta.ts` | Simulação da coleta e da auditoria do D.U.L.C.E. |
| `src/impressao.ts` | Simulação da recuperação de desastre do nvCUPS |
| `src/retrato.ts` | Retrato que se forma em pontos |
| `src/margem.ts` | Ponte de margem, com dados fictícios |
| `src/marca.ts` | Evolução da marca H.info |
| `src/churn.ts` | Simulador com o resultado real do modelo na base de teste |
| `src/curriculo.ts` | Currículo montado conforme a vaga, com gráficos e PDF |
| `src/contato.ts` | WhatsApp e e-mail com mensagem pronta |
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
| `laboratorio.html` | Modelo de cancelamento, ponte de margem e relatório anonimizado |
| `nvcups.html` | Painel de demonstração do servidor de impressão, com dados fictícios |

Os dados do painel são gerados por `python3 ferramentas/gerar_painel_nvcups.py`.

Fontes: Anybody, Schibsted Grotesk e JetBrains Mono, sob a SIL Open Font License (`fontes/LICENCAS.txt`).
