# Portfólio de Henrique Silva

**Acesse:** https://86henriquesilva.github.io

Estudos de caso em dados, automação em ambiente hospitalar e um currículo que se monta para cada vaga.

## Páginas

| Página | Conteúdo |
| --- | --- |
| `index.html` | Apresentação, estudos, currículo por vaga, competências, experiência e formação |
| `caso-cancelamento.html` | Quem vai cancelar? Base pública, SQL, filtros e recomendação |
| `caso-impressao.html` | Onde poupar papel? Dados simulados |
| `caso-ponto.html` | Bateu ou não bateu o ponto? Dados simulados, SQL em três fontes |
| `caso-margem.html` | Por que o lucro caiu? Dados simulados, com valor de Shapley |
| `caso-nvcups.html` | Estudo de engenharia do nvCUPS |
| `historia.html` | Minha trajetória, em uma página interativa |
| `dulce.html`, `aton.html`, `nvcups.html`, `homelab.html`, `plantao.html`, `laboratorio.html` | Projetos e demonstrações |

## Organização

```text
conteudo/      o que o site diz: textos das páginas, menus, experiência e competências
moldes/        a estrutura comum a todas as páginas e o modo offline
ferramentas/   gerador das páginas, em Python sem dependências
src/
  paginas/     um arquivo por página: só liga as peças
  componentes/ gráficos, simuladores e animações
  calculos/    matemática pura, sem tocar na tela, e por isso testável
  nucleo/      o que todos usam: dados, contato, animação
analises/      consultas SQL e modelo dos estudos
dados/         JSON lido pelas páginas
assets/        estilos e scripts empacotados
testes/        testes do site e dos cálculos
```

Os arquivos `.html` da raiz, `assets/*.js`, `sw.js` e `sitemap.xml` são **gerados**. Para mudar um texto, edite `conteudo/`.

## Decisões

- **Conteúdo separado de estrutura.** Há um molde só. Mudar o menu ou o cabeçalho é mudar um lugar.
- **Montar na memória, gravar no fim.** Assim o teste compara o publicado com o conteúdo e acusa página desatualizada.
- **Versão calculada pelo conteúdo.** O endereço de cada estilo e script leva uma assinatura dos arquivos. O navegador nunca mistura versão nova com antiga.
- **Cálculo isolado da tela.** A decomposição de margem e a escolha de itens do currículo têm testes próprios.
- **O SQL mostrado é o SQL usado.** As páginas leem os mesmos arquivos que geraram os números.

## Como montar

```bash
npm install
npm run montar      # confere tipos e formatação, empacota os scripts e gera as páginas
npm run testar      # links, imagens, privacidade, modo offline e cálculos
npm run formatar    # aplica o padrão de escrita
```

Para refazer as análises:

```bash
pip install duckdb scikit-learn imbalanced-learn
python3 analises/gerar.py TelecomX_Data_Final_Ajustado.csv
python3 analises/modelo.py TelecomX_Data_Final_Ajustado.csv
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
