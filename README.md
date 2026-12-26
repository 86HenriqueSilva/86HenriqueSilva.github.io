# Portfólio de Henrique Silva

**Acesse:** https://86henriquesilva.github.io

Estudos de caso em dados, automação em ambiente hospitalar e um currículo que se monta para cada vaga.

## Páginas

| Página | Conteúdo |
| --- | --- |
| `index.html` | Apresentação, estudos, currículo por vaga, competências, experiência e formação |
| `caso-cancelamento.html` | Quem vai cancelar? Base pública, SQL, filtros e recomendação |
| `caso-impressao.html` | Onde poupar papel? Dados simulados |
| `caso-margem.html` | Por que o lucro caiu? Dados simulados, com valor de Shapley |
| `caso-nvcups.html` | Estudo de engenharia do nvCUPS |
| `historia.html` | Minha trajetória, em uma página interativa |
| `dulce.html`, `aton.html`, `nvcups.html`, `homelab.html`, `laboratorio.html` | Projetos e demonstrações |

## Organização

| Pasta | O que tem |
| --- | --- |
| `analises/` | Consultas SQL dos estudos e o script que as executa (DuckDB) |
| `src/` | Código em TypeScript, sem framework |
| `ferramentas/` | Scripts em Python que geram páginas e dados |
| `dados/` | JSON lido pelas páginas |
| `assets/` | CSS e os arquivos montados. Para mudar um `.js`, altere `src/` |

O SQL mostrado nas páginas é lido dos mesmos arquivos que geraram os números.

## Como montar

```bash
npm install
npm run montar                                  # TypeScript para assets/
python3 ferramentas/montar_paginas.py           # página principal e estudos

pip install duckdb                              # só para refazer as análises
python3 analises/gerar.py TelecomX_Data_Final_Ajustado.csv
python3 analises/modelo.py TelecomX_Data_Final_Ajustado.csv   # pede scikit-learn e imbalanced-learn
```

A base dos clientes está em [Challenge-Telecon-x_2-](https://github.com/86HenriqueSilva/Challenge-Telecon-x_2-).

## Próximos passos

- Um segundo estudo com dados públicos de saúde
- Um painel em Power BI
- Fechar um trimestre de medição do nvCUPS

## Detalhes

- Funciona sem internet depois da primeira visita (service worker).
- Tema claro e escuro, navegação por teclado e respeito a quem pede menos movimento.
- Fontes sob a SIL Open Font License (`fontes/LICENCAS.txt`).
- A versão anterior está no histórico, em [72d10d8](https://github.com/86HenriqueSilva/86HenriqueSilva.github.io/tree/72d10d8).
