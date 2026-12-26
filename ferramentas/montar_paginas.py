"""
Gera a página principal e os três estudos a partir de um molde único (Template Method).

Uso, na raiz do projeto: python3 ferramentas/montar_paginas.py
"""
from pathlib import Path
import json

SITE, V = "https://86henriquesilva.github.io", "20261226r"
TODAS = ["historia.html", "dulce.html", "aton.html", "nvcups.html", "laboratorio.html"]  # páginas mantidas à mão
PAGINAS = [("index.html", "Início"), ("caso-cancelamento.html", "Clientes"), ("caso-impressao.html", "Hospital"), ("caso-nvcups.html", "nvCUPS"), ("caso-margem.html", "Lucro")]


def molde(arquivo, titulo, descricao, corpo, js, menu, extra=""):
    url = f"{SITE}/" + ("" if arquivo == "index.html" else arquivo)
    return f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>{titulo}</title>
<meta name="description" content="{descricao}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="{titulo}">
<meta property="og:description" content="{descricao}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/imagens/capa.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2a2b30">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="icone.svg" type="image/svg+xml">
<link rel="manifest" href="site.webmanifest">
<link rel="preload" href="fontes/anybody.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/estilo.css?v={V}">
<link rel="stylesheet" href="assets/b.css?v={V}">
{extra}</head>
<body class="b">
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<nav class="menu" aria-label="Principal"><b>Henrique Silva</b>{menu}</nav>
<main id="conteudo">
{corpo}
</main>
<script src="assets/{js}?v={V}"></script>
</body>
</html>
'''


CONTATO = '''<section class="band sol fim" id="contato"><div class="in"><h2>Tem um número que ninguém explica?</h2><p>Me conte o problema. Respondo por WhatsApp ou e-mail.</p>
  <button class="btn azul" data-contato="whatsapp">Chamar no WhatsApp</button><button class="btn azul" data-contato="email">Enviar e-mail</button><button class="btn escuro" data-contato="copiar">Copiar e-mail</button><a class="btn escuro" href="https://www.linkedin.com/in/henriquesilvatech/">LinkedIn</a><a class="btn escuro" href="https://github.com/86HenriqueSilva">GitHub</a></div></section>'''

curriculo = Path("ferramentas/partes/curriculo.html").read_text().replace("Escolha e meu currículo se monta na hora, começando pelo que importa para ela.", "Escolha e o currículo se monta na hora. Dá para salvar em PDF ou copiar o link já na vaga certa.")

COMPETENCIAS = [
    ("Análise de dados", [("Python e Pandas", "Tratamento e modelo do estudo de cancelamento"), ("SQL", "Consultas abertas nos dois estudos, em DuckDB"), ("Análise exploratória e indicadores", "Taxas, recortes e controle de variáveis no estudo 1"), ("Aprendizado de máquina", "Random Forest no estudo 1, equipe do FinSight AI"), ("Power BI", "Em estudo, com 11 horas de cursos")]),
    ("Automação", [("Python e Selenium", "Rotinas do nvCUPS e robô de chamados em teste"), ("PowerShell", "Avisos sonoros do hospital, com código aberto"), ("Agendamento e alertas", "20 rotinas próprias no servidor de impressão"), ("Integração de sistemas", "Active Directory, contadores de impressoras e e-mail")]),
    ("Infraestrutura", [("Linux", "Servidores Ubuntu no trabalho e em casa"), ("CUPS", "Serviço de impressão de uma unidade hospitalar"), ("pfSense e VPN", "Firewall implantado e reconhecido em carta"), ("Docker e Proxmox", "Teste e produção separados, réplica para desastre"), ("Oracle Cloud", "Certificação Foundations Associate")]),
    ("Desenvolvimento", [("FastAPI e PostgreSQL", "Painel do nvCUPS"), ("Git e GitHub", "Versão e publicação dos servidores e deste site"), ("TypeScript, HTML e CSS", "Este site, sem framework"), ("Testes automatizados", "276 no projeto D.U.L.C.E.")]),
]
EXPERIENCIA = [
    ("2024 até hoje", "Técnico de informática", "Hospital Nossa Senhora das Graças (Hospital Alfa), FGH", "Criei o nvCUPS, automatizei os avisos sonoros e contribuí para a acreditação ONA Nível 1. Atendo o MV SOUL em 1º e 2º níveis."),
    ("2023", "Estágio em sistemas", "Gruner", "Automatizei em dupla o relatório de faturamento, com Python e Pandas."),
    ("2017 a 2023", "Consultor por conta própria", "H.info", "Minha empresa, já encerrada. Infraestrutura para pequenas e médias empresas, também na pandemia: cabeamento, câmeras, firewall pfSense, servidores e suporte."),
    ("2013 a 2016", "Analista de TI", "Ponto Forte Construções, filial Recife", "Implantei o firewall pfSense e cuidei de servidores e ERP."),
    ("2010 a 2013", "Analista de sistemas", "Instituto de Olhos do Recife", "Validei cobranças em XML, nos padrões TISS e TUSS, e mantive os dados dos sistemas de saúde."),
    ("2008 a 2010", "Técnico de bancada", "Tamar Informática", "Comecei pelo conserto de nobreaks."),
]
comp = "".join(f'<div><h3>{n}</h3><dl>' + "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in l) + "</dl></div>" for n, l in COMPETENCIAS)
exp = "".join(f'<li><b>{p}</b><div><h3>{c}</h3><p class="onde">{o}</p><p>{t}</p></div></li>' for p, c, o, t in EXPERIENCIA)

inicio = f'''<header class="heroi"><div class="in">
  <div class="fala"><h1>Descubro por que o número mudou. E construo o que resolve.</h1>
    <p class="lead"><strong>Análise de dados, Python e automação.</strong> Sou Edson Henrique Ferreira da Silva e trago mais de 15 anos de tecnologia, com servidores Linux e vivência em hospitais.</p>
    <a class="btn escuro" href="#estudos">Ver os estudos</a><a class="btn contorno" href="#curriculo">Currículo por vaga</a>
    <p class="lema-topo"><a href="#sobre">Em busca de conhecimento e crescimento, de forma constante.</a></p></div>
  <figure class="achado"><figcaption>De cada dois clientes novos, um vai embora. Depois de quatro anos, sai menos de um em cada dez.</figcaption><svg id="curva" role="img" aria-label="Taxa de cancelamento por tempo de casa: 51% até 6 meses, 34,7% de 7 a 12, 28,1% de 13 a 24, 19,7% de 25 a 48 e 9,2% depois disso"></svg><p>Taxa de cancelamento por meses de casa. <a href="caso-cancelamento.html">Ver como cheguei aqui</a></p></figure>
</div></header>

<section class="band vitrine-nv" id="nvcups"><div class="in"><div class="cab"><h2>Este sistema eu criei, e um hospital usa todo dia</h2><div><p>O nvCUPS cuida de mais de 50 impressoras: mostra quem imprimiu, qual fila travou e quanto o papel poupado vale em reais. O relatório chega à gestão por e-mail.</p></div></div>
  <a class="janela" href="caso-nvcups.html#telas"><img src="imagens/nvcups-visao.jpg" width="1760" height="1100" alt="Painel do nvCUPS com impressões, páginas, folhas, linha do tempo e análise automática do mês"></a>
  <p class="nota">Tela do programa real, com dados inventados.</p>
  <a class="btn" href="caso-nvcups.html#telas">Ver todas as telas</a><a class="btn vazado" href="caso-nvcups.html#relatorio">Ver o relatório</a><a class="btn vazado" href="nvcups.html">Mexer na demonstração</a></div></section>

<section class="band" id="estudos"><div class="in"><h2>Quatro perguntas, do problema à recomendação</h2>
  <ol class="casos">
    <li><a href="caso-cancelamento.html"><h3>Quem vai cancelar, e para quem ligar primeiro?</h3><p class="resposta">568 clientes ativos reúnem três sinais de risco. São 1 em cada 10, e é por eles que eu começaria.</p><p>Python, SQL e aprendizado de máquina, com a base pública de um desafio da Alura.</p><u>Ler o estudo</u></a></li>
    <li><a href="caso-impressao.html"><h3>Onde um hospital pode poupar papel?</h3><p class="resposta">Não é onde mais se imprime. Dois setores guardam 70% da economia que falta.</p><p>SQL, indicadores e um plano que você monta. Dados simulados.</p><u>Ler o estudo</u></a></li>
    <li><a href="caso-nvcups.html"><h3>Como trocar um servidor que não pode parar?</h3><p class="resposta">Com réplica ensaiada: cerca de 16 minutos para voltar, e a impressão continuou.</p><p>Linux, Python, PostgreSQL e Docker, em produção em uma unidade hospitalar.</p><u>Ler o estudo</u></a></li>
    <li><a href="caso-margem.html"><h3>As vendas subiram. Por que o lucro caiu?</h3><p class="resposta">Quatro causas mudaram juntas. Dá para medir o peso de cada uma, sem sobra.</p><p>Decomposição de margem e comparação de cenários. Dados simulados.</p><u>Ler o estudo</u></a></li>
  </ol></div></section>

<section class="band dulce" id="dulce"><div class="in"><div class="duo"><div><h2>Oito métodos contra o acaso. Nenhum venceu, e eu sei provar.</h2><p>A D.U.L.C.E. é minha plataforma de estatística e análise preditiva. Ela coleta, testa e explica os dados sozinha, a cada 15 minutos.</p><p>Ela me ensinou o mais difícil em dados: não me enganar. Previsão gravada antes, teste final aberto uma única vez e o acaso como adversário.</p><a class="btn" href="dulce.html">Conhecer a D.U.L.C.E.</a></div><img src="imagens/dulce-grande.jpg" width="900" height="900" loading="lazy" alt="Logo DULCE: um cérebro de circuitos em ciano e roxo com um olho no centro"></div>
  <div class="parceiros"><a href="aton.html"><h3>Aton, quem busca</h3><p>Coleta os dados, encontra as lacunas e corrige sozinho. Ficou três dias desligado e não perdeu nenhum.</p><u>Conhecer o Aton</u></a><a href="homelab.html"><h3>Homelab, onde eu ensaio</h3><p>Meu Proxmox em casa hospeda os dois. Foi ali que ensaiei reconstruir o nvCUPS do zero antes de fazer isso no hospital.</p><u>Entrar no homelab</u></a></div></div></section>

{curriculo}

<section class="band" id="competencias"><div class="in"><div class="cab"><h2>O que sei fazer, e onde provei</h2><p>Só entra aqui o que tem projeto, certificado ou uso no trabalho por trás.</p></div><div class="provas">{comp}</div></div></section>

<section class="band grafite" id="experiencia"><div class="in"><div class="cab"><h2>Comecei consertando nobreak. Sigo sem deixar nada parar.</h2><p>Essa experiência é meu diferencial em dados: sei como a informação nasce, o que a estraga no caminho e quem depende dela.</p></div><ol class="exp">{exp}</ol></div></section>

<section class="band eu" id="sobre"><div class="in duo"><img src="imagens/henrique.jpg" width="880" height="1100" loading="lazy" alt="Henrique, de óculos, blazer e gravata"><div><h2>Prazer, Henrique.</h2><p class="lema">Em busca de conhecimento e crescimento, de forma constante.</p><p>Sou de Pernambuco. Fiz minha primeira faculdade depois de anos de prática, porque quis sair do suporte e chegar aos dados. Hoje curso Ciência da Computação.</p><p>Gosto de software livre, de documentar o que faço e de perguntas difíceis. Procuro uma equipe onde eu possa analisar, automatizar e ver o resultado sendo usado.</p><figure class="versiculo"><p>Estou onde estou primeiro por Deus, e depois pelas minhas escolhas.</p><blockquote>“Assim, pois, isto não depende do que quer, nem do que corre, mas de Deus, que se compadece.”</blockquote><figcaption>Romanos 9:16, Almeida Revista e Corrigida</figcaption></figure><a class="btn escuro" href="historia.html">Conhecer minha história</a></div></div></section>

<section class="band nevoa" id="formacao"><div class="in"><h2>Formação e certificações</h2><div class="duas"><div><h3>Graduação</h3><ul class="lisa"><li><b>Tecnólogo em Análise e Desenvolvimento de Sistemas</b>Uninassau, 2.000 h. Concluído em 2025</li><li><b>Bacharelado em Ciência da Computação</b>Wyden. Em andamento, previsão de 2029</li></ul></div><div><h3>Certificações profissionais</h3><ul class="lisa"><li><b>Oracle Cloud Infrastructure 2025 Foundations Associate</b>Oracle, junho de 2026</li><li><b>Google Data Analytics</b>Google, 8 cursos, 2024. <a href="https://coursera.org/verify/professional-cert/JKJ3ZJYKZZ8L">Verificar</a></li></ul></div><div><h3>Cursos técnicos</h3><ul class="lisa"><li><b>Desenvolvimento de Sistemas</b>Escola Técnica FAT, 1.200 h. Concluído em 2026</li><li><b>Informática</b>Leiaut, com o professor Carielo, 1.130 h. Concluído em 2009</li><li><b>Marketing</b>Escola Técnica FAT, 800 h. Concluído em 2025</li></ul></div><div><h3>Bootcamps</h3><ul class="lisa"><li><b>Back-end com Kotlin</b>DIO e TQI, 112 h, 2023</li><li><b>Cloud AWS</b>DIO, 73 h, 2023</li><li><b>Python para análise de dados</b>DIO, 68 h, 2024</li></ul></div><div><h3>Cursos livres mais longos</h3><ul class="lisa"><li><b>Programação Java</b>ADM&amp;TEC e Seteq, 440 h, 2022</li><li><b>Front-end</b>Softex Pernambuco, 276 h, 2023</li><li><b>IA aplicada à visão computacional</b>Facti e Softex, 240 h, 2024</li><li><b>Google AI Essentials</b>Google, 2025. <a href="https://coursera.org/verify/6VFOSU2VO1Q1">Verificar</a></li></ul></div></div>
  <h3 class="sub">Acervo completo</h3><div class="find"><input id="busca" type="search" placeholder="Buscar: python, sql, linux, 2024" aria-label="Buscar formação"><span id="conta" aria-live="polite"></span></div><ul class="all" id="lista"></ul></div></section>

<section class="band" id="codigo"><div class="in"><div class="cab"><h2>Projetos e código</h2><p>O que é público está aberto para leitura. O que é interno ou pessoal tem página própria, com o código explicado.</p></div><ul class="outros">
  <li><h3>nvCUPS</h3><p>Servidor de impressão auditado, em Python, FastAPI, PostgreSQL e Docker.</p><p class="elos"><a href="caso-nvcups.html">Estudo de caso</a> <a href="caso-nvcups.html#telas">Telas</a> <a href="nvcups.html">Demonstração</a> <span>Código fechado, é interno</span></p></li>
  <li><h3>FinSight AI</h3><p>Saúde financeira com aprendizado de máquina, em equipe, no hackathon ONE G9 de 2026. Fui o analista de dados.</p><p class="elos"><a href="https://github.com/No-Country-simulation/G9-BR-TEAM-20">Código</a></p></li>
  <li><h3>Cancelamento de clientes</h3><p>Análise da base e modelo de previsão, em Python.</p><p class="elos"><a href="caso-cancelamento.html">Estudo de caso</a> <a href="https://github.com/86HenriqueSilva/Challenge-Telecom-_X">Análise</a> <a href="https://github.com/86HenriqueSilva/Challenge-Telecon-x_2-">Modelo</a></p></li>
  <li><h3>Consultas deste site</h3><p>O SQL e os scripts que geraram os números dos estudos.</p><p class="elos"><a href="https://github.com/86HenriqueSilva/86HenriqueSilva.github.io/tree/main/analises">Código</a></p></li>
  <li><h3>Avisos sonoros do hospital</h3><p>Horários fixos, sorteio equilibrado e registro, em PowerShell.</p><p class="elos"><a href="historia.html#avisos">Demonstração</a> <a href="https://github.com/86HenriqueSilva/execucao_de_audio_powershell">Código</a></p></li>
  <li><h3>Visão computacional</h3><p>Cadernos do curso, com redes neurais, OCR e reconhecimento facial.</p><p class="elos"><a href="historia.html#visao">Demonstração</a> <a href="https://github.com/86HenriqueSilva/Facti_Visao_Computacional">Cadernos</a></p></li>
  <li><h3>D.U.L.C.E.</h3><p>Estatística e análise preditiva, com previsões gravadas antes e conferidas depois. PostgreSQL, Docker e 276 testes.</p><p class="elos"><a href="dulce.html">Página do projeto</a> <span>Código fechado</span></p></li>
  <li><h3>Aton</h3><p>Coletor que ficou três dias desligado e recuperou sozinho os 30 registros que faltavam.</p><p class="elos"><a href="aton.html">Página do projeto</a> <span>Código fechado</span></p></li>
  <li><h3>Homelab</h3><p>Proxmox em um notebook, com servidores virtuais, VPN e cópias testadas. É onde ensaio antes de mexer em produção.</p><p class="elos"><a href="homelab.html">Página do projeto</a></p></li>
</ul></div></section>

{CONTATO}'''

caso1 = '''<header class="capa azulao"><div class="in"><p class="tipo">Estudo de caso com base pública</p><h1>Quem vai cancelar, e para quem ligar primeiro?</h1><p class="lead">A Telecom X perdeu 1 em cada 4 clientes. A equipe de retenção não consegue ligar para todos. Por onde ela começa?</p></div></header>
<div class="resumo sol"><div class="in"><p>Pelos 568 clientes ativos com contrato mensal, fibra óptica e cheque eletrônico. No histórico, 58% de quem tinha os três sinais cancelou.</p></div></div>
<article class="texto">
<h2>Os dados</h2><p>São 7.267 clientes e 21 colunas: perfil, serviços contratados, tipo de contrato, forma de pagamento, valores e se a pessoa cancelou. A base é pública, do programa Oracle Next Education com a Alura, e a empresa é fictícia.</p>
<div class="scroll" tabindex="0" role="group" aria-label="Tabela"><table class="tab dic"><caption>Colunas que decidiram a análise</caption><thead><tr><th>Coluna</th><th>O que diz</th><th>Exemplo</th></tr></thead><tbody><tr><td>Evasao</td><td>Se o cliente cancelou</td><td>Sim, Não</td></tr><tr><td>Meses_Contrato</td><td>Tempo de casa</td><td>9</td></tr><tr><td>Tipo_Contrato</td><td>Prazo assumido</td><td>Mês a mês, Um ano, Dois anos</td></tr><tr><td>Metodo_Pagamento</td><td>Como paga a conta</td><td>Cheque eletrônico</td></tr><tr><td>Valor_Mensal</td><td>Mensalidade</td><td>65,60</td></tr></tbody></table></div>
<h2>A preparação</h2><p>Os dados chegam em JSON com campos dentro de campos. Abri a estrutura em tabela, traduzi as colunas e converti valores que vinham como texto.</p><p>Havia 224 clientes sem informação de cancelamento. O perfil deles se parece com o de quem ficou, então os tratei como ativos. É uma premissa minha. Se fossem retirados, a taxa iria de 25,7% para 26,5%, e a conclusão seria a mesma.</p>
<h2>O que aparece primeiro</h2><p>O contrato mensal cancela quase quatro vezes mais que o de um ano.</p><div id="g-contrato"></div><div id="s-contrato"></div>
<h2>Mas será que é o contrato?</h2><p>Esta é a pergunta que evita um erro caro. Cliente novo cancela mais e também costuma ter contrato mensal. O culpado poderia ser só o tempo de casa. Então comparei pessoas com o <strong>mesmo tempo</strong>:</p>
<div class="scroll" tabindex="0" role="group" aria-label="Tabela"><table class="tab"><caption>Taxa de cancelamento por tempo de casa e contrato</caption><thead><tr><th>Tempo de casa</th><th>Contrato mensal</th><th>Um ano ou mais</th><th>Clientes com prazo</th></tr></thead><tbody id="g-controle"></tbody></table></div>
<p>A diferença continua em todas as linhas. O contrato importa mesmo entre clientes com o mesmo tempo de casa.</p><div id="s-controle"></div>
<h2>Explore você</h2><p>Combine os filtros e veja onde o risco cresce ou some.</p>
<div class="painel-ex"><div id="filtros"></div><button class="btn escuro" id="limpar">Limpar filtros</button><dl class="medidas"><div><dt>Clientes no recorte</dt><dd id="e-clientes"></dd></div><div><dt>Cancelaram</dt><dd id="e-taxa"></dd></div><div><dt>Pontos em relação à média</dt><dd id="e-dif"></dd></div></dl><h3>Cancelamento por meses de casa</h3><div id="e-tempo"></div><p id="e-leitura" class="leitura" aria-live="polite"></p></div>
<h2>Os três sinais juntos</h2><p>Contrato mensal, fibra óptica e cheque eletrônico. Contei quantos sinais cada cliente tem:</p><div id="g-alvo"></div><div id="s-alvo"></div>
<h2>O modelo, e por que "taxa de acerto" engana</h2><p>Treinei um Random Forest para calcular o risco de cada cliente. Ele acerta 78% dos casos. Parece ótimo, até lembrar que responder sempre "ninguém cancela" acertaria <span id="m-ingenuo"></span>, sem encontrar um único cliente em risco.</p><p>Por isso uso outras duas medidas. <strong>Precisão:</strong> de cada 100 avisos, quantos estavam certos? <strong>Recall:</strong> de cada 100 que cancelaram, quantos o modelo encontrou? Uma costuma subir quando a outra cai. Mexa no corte e veja:</p>
<div class="painel-ex"><label class="regua" for="corte">Avisar quando o risco passar de <b id="corte-v"></b></label><input type="range" id="corte" min="0" max="16" value="8">
<div class="modelo"><div class="scroll" tabindex="0" role="group" aria-label="Tabela"><table class="tab matriz"><caption>Matriz de confusão</caption><thead><tr><td></td><th>Modelo não avisou</th><th>Modelo avisou</th></tr></thead><tbody><tr><th>Ficou</th><td class="bom"><b id="vn"></b>acerto</td><td class="ruim"><b id="fp"></b>alarme falso</td></tr><tr><th>Cancelou</th><td class="ruim"><b id="fn"></b>escapou</td><td class="bom"><b id="vp"></b>encontrado</td></tr></tbody></table></div>
<figure><figcaption>Curva ROC, AUC de <span id="m-auc"></span></figcaption><svg id="roc" viewBox="0 0 300 310" role="img" aria-label="Curva ROC do modelo, acima da linha do acaso"></svg></figure></div>
<dl class="medidas quatro"><div><dt>Acurácia</dt><dd id="acu"></dd></div><div><dt>Precisão</dt><dd id="pre"></dd></div><div><dt>Recall</dt><dd id="rec"></dd></div><div><dt>F1, equilíbrio das duas</dt><dd id="f1"></dd></div></dl><p id="m-leitura" class="leitura" aria-live="polite"></p></div>
<p>Treino com <span id="m-treino"></span> e teste com <span id="m-teste"></span>, sem mistura. Como só um quarto cancela, equilibrei as classes com SMOTE, apenas no treino.</p>
<p>Qual corte escolher? Ligar é barato perto de perder um cliente. Eu começaria em 40%: encontra 79% de quem ia sair, e pouco mais da metade das ligações acerta o alvo.</p>
<p class="nota">Resultados refeitos em dezembro de 2026. O caderno original no GitHub mostra recall de 72%, porque as versões das bibliotecas eram outras. <a href="laboratorio.html#churn">Ver os clientes ordenados por risco</a></p>
<h2>O que eu recomendo</h2><ol class="reco"><li><b>Ligar primeiro para os 568 clientes com três sinais.</b> Eles representam cerca de 50 mil em mensalidades.</li><li><b>Oferecer contrato de um ano ainda nos primeiros seis meses,</b> quando metade dos novos vai embora.</li><li><b>Investigar a fibra óptica.</b> O dado mostra que esses clientes saem mais, mas não diz se é preço ou qualidade.</li><li><b>Medir com um grupo de controle.</b> Ligar para metade do grupo e comparar, para saber se a ação funciona.</li></ol>
<h2>O que este estudo não prova</h2><p>Ele mostra associação, e não causa. Quem escolhe contrato longo pode já ser mais fiel. Só o teste com grupo de controle separa as duas coisas.</p><p>O modelo tem limites parecidos. Ele aprendeu com uma foto da base, sem datas, então não diz quando o cliente vai sair. E a empresa é fictícia: em uma real, eu treinaria de novo e acompanharia o acerto mês a mês.</p>
<p class="codigo"><a href="https://github.com/86HenriqueSilva/Challenge-Telecom-_X">Análise no GitHub</a> <a href="https://github.com/86HenriqueSilva/Challenge-Telecon-x_2-">Modelo no GitHub</a></p>
</article>
''' + CONTATO

caso2 = '''<header class="capa grafite"><div class="in"><p class="tipo">Estudo de caso com dados simulados</p><h1>Onde um hospital pode poupar papel sem atrapalhar ninguém?</h1><p class="lead">A direção pediu para reduzir impressão. A primeira ideia é cobrar quem imprime mais. Vamos ver se faz sentido.</p></div></header>
<div class="resumo sol"><div class="in"><p>Não faz. Os setores que mais imprimem já usam frente e verso. Dois setores médios guardam 70% da economia que falta.</p></div></div>
<article class="texto">
<p class="aviso-sim">Todos os números desta página são inventados. O hospital, os setores e os volumes foram gerados por um script, para mostrar o método sem expor dados do meu trabalho.</p>
<h2>Os dados</h2><p>São 90 dias de impressão em 12 impressoras, uma por setor. Cada linha traz o dia, o setor, o andar, o número de páginas e se a impressora está em frente e verso. O script usa semente fixa, então qualquer pessoa chega à mesma base.</p>
<h2>A preparação</h2><p>O cuidado aqui é a unidade. Impressora conta <strong>páginas</strong>, e a compra é feita em <strong>folhas</strong>. Em frente e verso, 10 páginas gastam 5 folhas. Quem compara as duas coisas sem converter conclui errado.</p>
<h2>Quem imprime mais?</h2><p>Farmácia, Faturamento, Recepção e Laboratório somam mais da metade das páginas. Mas repare nas barras claras: eles já economizam. Cobrar esses setores não pouparia nada.</p><div id="g-setores"></div><div id="s-setores"></div>
<h2>Monte o seu plano</h2><p>Quatro setores ainda imprimem só na frente. Escolha em quais ligar o frente e verso e veja quanto cada decisão rende em 90 dias.</p>
<div class="painel-ex"><div class="escolhas" id="escolhas" role="group" aria-label="Setores"></div><dl class="medidas"><div><dt>Folhas no período</dt><dd id="p-folhas"></dd></div><div><dt>Folhas poupadas</dt><dd id="p-ganho"></dd></div><div><dt>Da economia possível</dt><dd id="p-parte"></dd></div></dl><div id="g-plano"></div><p id="p-leitura" class="leitura" aria-live="polite"></p></div><div id="s-prioridade"></div>
<h2>Quando fazer a mudança?</h2><p>No fim de semana o volume cai para menos da metade. É a janela para trocar a configuração e testar sem fila na porta.</p><div id="g-semana"></div><div id="s-semana"></div>
<h2>O que eu recomendo</h2><ol class="reco"><li><b>Começar pela Enfermaria B e pelo Centro cirúrgico.</b> Duas mudanças, 70% do resultado.</li><li><b>Ouvir a equipe antes.</b> Algum formulário pode exigir folha só na frente. Esse vira exceção registrada.</li><li><b>Mudar em um sábado</b> e acompanhar a semana seguinte.</li><li><b>Comparar com o contador físico da impressora,</b> para ter certeza de que a queda é real.</li></ol>
<h2>O que este estudo não mostra</h2><p>Ele trata de folhas, e não de reais. Para falar em dinheiro, faltam o preço da resma e o custo do toner. Também não diz se o documento precisava ser impresso, que costuma ser a pergunta seguinte.</p>
<p class="codigo"><a href="nvcups.html">Mexer no painel de demonstração</a> <a href="caso-nvcups.html">Ver o sistema por trás</a></p>
</article>
''' + CONTATO

caso3 = '''<header class="capa azulao"><div class="in"><p class="tipo">Estudo de caso de engenharia, em produção</p><h1>Como trocar um servidor que não pode parar?</h1><p class="lead">O nvCUPS é um projeto interno que criei para a unidade hospitalar onde trabalho. Ele imprime, registra e cuida de si mesmo em mais de 50 impressoras.</p></div></header>
<div class="resumo sol"><div class="in"><p>Com a impressão separada da auditoria, uma réplica ensaiada e rotinas que avisam antes do usuário ligar.</p></div></div>
<article class="texto">
<h2>O ponto de partida</h2><p>O serviço anterior rodava em um sistema já sem suporte. Imprimia, mas ajudava pouco a responder perguntas simples: quem está gastando papel, qual impressora falha mais, de onde saiu esta folha esquecida.</p>
<h2>O objetivo</h2><p>Trocar tudo sem interromper o hospital, e fazer cada impressão virar informação útil para a gestão, respeitando a privacidade.</p>
<h2>A decisão mais importante</h2><p>A impressão e a auditoria seguem caminhos separados. Se o banco de dados cair, a folha sai do mesmo jeito e o registro entra depois.</p>
<div class="arq" role="img" aria-label="Caminho da impressão: estações, CUPS e impressoras. Caminho da auditoria, que não bloqueia: registro, PostgreSQL e painel"><p>Imprimir, sem esperar</p><div class="rota"><b>Estações</b><b>CUPS</b><b>Impressoras</b></div><p>Registrar, em paralelo</p><div class="rota dois"><b>Registro</b><b>PostgreSQL</b><b>Painel</b></div></div>
<h2>O caminho do dado</h2><p>Cada folha impressa percorre quatro etapas até virar informação. Conferi esta descrição no código em produção.</p>
<ol class="fluxo"><li><b>Coletar</b><p>Um programa em Python, ligado ao CUPS, anota quem imprimiu, onde, quando e se foi frente e verso. O pedido segue para a impressora sem esperar.</p><small>Ubuntu Server, CUPS, Python</small></li><li><b>Tratar</b><p>Outro serviço lê cada anotação, conta as páginas do documento e converte páginas em folhas. Se o mesmo pedido chegar duas vezes, ele atualiza em vez de duplicar.</p><small>Python em contêiner Docker</small></li><li><b>Guardar</b><p>O registro vai para o banco. Produção e teste têm bancos separados, e o detalhe é apagado depois de 30 dias.</p><small>PostgreSQL</small></li><li><b>Apresentar</b><p>O painel mostra o dia, o mês e cada impressora. Relatórios semanais e mensais saem por e-mail, em PDF.</p><small>FastAPI, contas de rede da equipe</small></li></ol>
<p>Em paralelo, o sistema lê o contador físico de cada impressora pela rede, de hora em hora. É a segunda opinião que mostra se algo passou por fora.</p>
<h2 id="telas">O painel por dentro</h2><p>Estas são telas do programa real, com pessoas, setores e números inventados. Rodei uma cópia fora do hospital só para fotografar. Toque para ampliar.</p><figure class="tela"><a href="imagens/nvcups-visao.jpg"><img src="imagens/nvcups-visao.jpg" width="1760" height="1100" loading="lazy" alt="Visão geral do painel: impressões, páginas, folhas, resmas, linha do tempo e análise automática do período"></a><figcaption><b>Visão geral.</b> O mês em números, comparado ao anterior, com uma leitura automática em frases.</figcaption></figure><figure class="tela"><a href="imagens/nvcups-impressoras.jpg"><img src="imagens/nvcups-impressoras.jpg" width="1760" height="1100" loading="lazy" alt="Tela de impressoras: doze equipamentos fictícios com volume, atividade e uso do carimbo"></a><figcaption><b>Impressoras.</b> Quem está ativa, quem está sobrecarregada e onde o carimbo está ligado.</figcaption></figure><figure class="tela"><a href="imagens/nvcups-auditoria.jpg"><img src="imagens/nvcups-auditoria.jpg" width="1760" height="1100" loading="lazy" alt="Tela de auditoria: lista de impressões fictícias com hora, pessoa, impressora, documento e código"></a><figcaption><b>Auditoria.</b> Quem, o quê, quando e onde. O código é o mesmo carimbado na folha.</figcaption></figure>
<h2 id="relatorio">O relatório que chega sozinho</h2><p>Aprendi a entregar análise por e-mail na <a href="dulce.html">D.U.L.C.E.</a>, meu projeto pessoal. No nvCUPS, a mesma ideia virou entrega de trabalho: toda segunda-feira e todo dia 1º, a gestão recebe um resumo pronto, com PDF e planilhas em anexo.</p>
<figure class="tela carta"><a href="imagens/nvcups-relatorio.jpg"><img src="imagens/nvcups-relatorio.jpg" width="1020" height="1625" loading="lazy" alt="E-mail de relatório com páginas, folhas, custo em reais, economia com frente e verso, consumo por impressora e uma anomalia de acesso"></a><figcaption>E-mail gerado pelo programa real, com pessoas, números e preço da resma inventados.</figcaption></figure>
<h3>Do papel ao dinheiro</h3><p>Folha poupada não convence ninguém em uma reunião. Reais convencem. O relatório divide as folhas poupadas por 500, multiplica pelo preço da resma e projeta o mês e o ano. No exemplo acima, 4.480 folhas viram R$ 224 em uma semana.</p>
<h3>Anomalias, com cuidado</h3><p>O sistema aponta o que foge do normal: o mesmo login em dois computadores no mesmo minuto, uma conta de quem já saiu ainda imprimindo, uma impressora parada. Cada caso é um indício para alguém verificar, e não uma acusação.</p>
<h3>Alertas na hora</h3><p>Se a cópia de segurança falha, um e-mail sai logo depois e outro avisa quando tudo volta ao normal. Ninguém precisa lembrar de olhar.</p>
<h2>Automação e monitoramento</h2><p>São 20 rotinas próprias, da checagem das filas a cada minuto ao relatório mensal. Pela agenda, passam de 23 mil execuções por dia. Uma delas restaura uma cópia de segurança toda semana, porque cópia nunca testada é só esperança.</p><p><a href="historia.html#hospital">Ver o relógio das rotinas</a></p>
<h2>O dia de desligar o principal</h2><p>Primeiro ensaiei no <a href="homelab.html">meu laboratório em casa</a>: um script reconstruiu o serviço do zero em menos de um minuto, com os dados íntegros. Depois, no hospital, restaurei uma réplica em cerca de 16 minutos, desliguei o servidor principal e ela assumiu a impressão. Experimente:</p>
<div class="simula"><canvas id="rede" role="img" aria-label="Folhas saem dos setores, passam pelo servidor e chegam à impressora"></canvas><div class="barra"><button class="btn" id="desligar">Desligar o principal</button><p id="aviso" aria-live="polite">Tudo normal.</p><p><b id="paginas">0</b> folhas impressas</p></div></div><p class="nota">Simulação acelerada. No teste real, a troca foi feita manualmente.</p>
<h2>Os indicadores</h2><p>Todos existem no sistema em produção. Os números reais são internos, então o painel público usa dados simulados.</p>
<div class="scroll" tabindex="0" role="group" aria-label="Tabela"><table class="tab"><thead><tr><th>Indicador</th><th>Decisão que ele apoia</th><th>Na demonstração</th></tr></thead><tbody><tr><th>Volume de impressão</th><td>Perceber mudança de rotina</td><td>Sim, simulado</td></tr><tr><th>Folhas e resmas</th><td>Planejar a compra de papel</td><td>Sim, simulado</td></tr><tr><th>Impressão por setor</th><td>Saber com quem conversar primeiro</td><td>Sim, simulado</td></tr><tr><th>Uso de cada impressora</th><td>Remanejar equipamento parado ou sobrecarregado</td><td>Sim, simulado</td></tr><tr><th>Frente e verso</th><td>Medir o papel poupado</td><td>Sim, simulado</td></tr><tr><th>Contador físico contra registro</th><td>Descobrir impressão que não passou pelo servidor</td><td>Não, só no sistema real</td></tr></tbody></table></div>
<h2>Os resultados até aqui</h2><ol class="reco"><li><b>Troca feita,</b> com o serviço antigo desligado.</li><li><b>Recuperação ensaiada ao vivo</b> e documentada.</li><li><b>Toda folha tem um código,</b> que permite achar a origem de um papel esquecido.</li><li><b>Registros apagados em 30 dias,</b> para guardar só o necessário.</li></ol>
<h2>O que ainda não posso afirmar</h2><p>Não divulgo percentual de economia de papel. A medição pelo novo sistema começou em dezembro de 2026, e o sistema antigo contava de outro jeito. Comparar os dois daria um número bonito e errado.</p>
<h2>Os próximos passos</h2><p>Fechar um trimestre medido com a mesma régua, definir metas por setor e levar o plano de redução de papel à gestão. Depois, um projeto ESG: mostrar a mesma economia também em impacto ambiental, com a fonte de cada conta.</p>
<p class="codigo"><a href="nvcups.html">Mexer no painel de demonstração</a> <a href="caso-impressao.html">Ver o estudo de papel</a></p>
</article>
''' + CONTATO

def controle(k, nome, teto, valor):
    return f'<label for="c-{k}">{nome} <b id="v-{k}"></b></label><input type="range" id="c-{k}" min="0" max="{teto}" value="{valor}">'


caso4 = '''<header class="capa grafite"><div class="in"><p class="tipo">Estudo de caso com dados simulados</p><h1>As vendas subiram. Por que o lucro caiu?</h1><p class="lead">Uma padaria reajustou os preços, vendeu mais em reais e terminou o mês com menos lucro. Cada pessoa culpa uma coisa. Quem tem razão?</p></div></header>
<div class="resumo sol"><div class="in"><p>O desconto foi o que mais pesou, por pouco. Ingredientes e troca de pão por bolo vieram logo atrás, e o reajuste compensou só uma parte.</p></div></div>
<article class="texto">
<p class="aviso-sim">A padaria e os valores são inventados. Usei esta técnica em um desafio profissional de análise de dados, mas aquele material é confidencial.</p>
<h2>O que aconteceu</h2><p>Em um mês, quatro coisas mudaram ao mesmo tempo: o cliente trocou parte do pão por bolo, que rende menos por real vendido. O preço subiu 6%. A loja deu 5% de desconto. E os ingredientes ficaram 8% mais caros.</p>
<h2>Quanto pesou cada causa</h2><p>Efeito de cada mudança no lucro do mês, em uma loja que vendia R$ 100 mil:</p><div id="g-real"></div><p id="total-real" class="leitura"></p>
<h2>Como separei as causas</h2><p>O caminho comum é mudar uma causa por vez e anotar a diferença. O problema é que <strong>a ordem altera o resultado</strong>. Se o desconto entra antes ou depois do reajuste, o peso dele muda.</p><p>Para não escolher uma ordem a dedo, calculei as 24 ordens possíveis e tirei a média. Essa técnica se chama valor de Shapley. Ela trata todas as causas do mesmo jeito, e a soma dos efeitos fecha com a queda total, sem sobra.</p><p>Faz diferença de verdade. No <a href="laboratorio.html#margem">laboratório</a>, com uma ordem só, a culpada parece ser a farinha. Com a média de todas, é o desconto.</p>
<h2>Monte outro cenário</h2><p>E se a loja não tivesse dado desconto? E se o reajuste fosse maior? As diferenças abaixo comparam com o que aconteceu.</p>
<div class="painel-ex"><div class="escolhas"><button data-cenario="{}">O que aconteceu</button><button data-cenario='{"desconto":0}'>Sem desconto</button><button data-cenario='{"preco":12}'>Reajuste de 12%</button><button data-cenario='{"mix":0}'>Sem troca por bolo</button></div>
<div class="regua-dupla">''' + "".join(f"<div>{controle(*c)}</div>" for c in (("mix", "Troca de pão por bolo", 30, 15), ("preco", "Reajuste de preço", 15, 6), ("desconto", "Descontos dados", 15, 5), ("custo", "Alta dos ingredientes", 20, 8))) + '''</div>
<div class="scroll" tabindex="0" role="group" aria-label="Tabela"><table class="tab"><caption>Comparação por mês</caption><thead><tr><td></td><th>Antes</th><th>Aconteceu</th><th>Seu cenário</th></tr></thead><tbody id="dre"></tbody></table></div><h3>Causas no seu cenário</h3><div id="g-cenario"></div><p id="m-cenario" class="leitura" aria-live="polite"></p></div>
<h2>O que eu recomendo</h2><ol class="reco"><li><b>Rever o desconto primeiro.</b> Foi a maior causa, depende só da loja e pode mudar amanhã.</li><li><b>Olhar a margem por produto,</b> e não só a venda total. O bolo aumenta o movimento e reduz o que sobra.</li><li><b>Negociar os ingredientes</b> ou comparar fornecedores. Foi a segunda maior causa.</li><li><b>Subir preço por último.</b> O modelo supõe que o cliente não compra menos, e isso precisa de teste.</li></ol>
<h2>O que este estudo não mostra</h2><p>A quantidade vendida ficou fixa para isolar as causas. Na vida real, preço maior costuma derrubar parte das vendas. Também ficaram fora aluguel, salários e impostos: é lucro bruto, e não o que sobra no fim.</p>
</article>
''' + CONTATO

pessoa = {"@context": "https://schema.org", "@type": "ProfilePage", "mainEntity": {"@type": "Person", "name": "Edson Henrique Ferreira da Silva", "alternateName": "Henrique Silva", "url": SITE, "image": f"{SITE}/imagens/henrique.jpg", "jobTitle": "Técnico de informática", "address": {"@type": "PostalAddress", "addressRegion": "PE", "addressCountry": "BR"}, "sameAs": ["https://www.linkedin.com/in/henriquesilvatech/", "https://github.com/86HenriqueSilva"], "knowsAbout": ["Análise de dados", "Python", "SQL", "Automação", "Linux"], "alumniOf": [{"@type": "CollegeOrUniversity", "name": "Uninassau"}]}}
ld = f'<script type="application/ld+json">{json.dumps(pessoa, ensure_ascii=False)}</script>\n'
menu_i = "".join(f'<a href="#{a}">{b}</a>' for a, b in (("nvcups", "nvCUPS"), ("estudos", "Estudos"), ("dulce", "D.U.L.C.E."), ("curriculo", "Currículo"), ("experiencia", "Experiência"), ("formacao", "Formação"), ("sobre", "Sobre"), ("contato", "Contato"))) + '<a href="historia.html">Minha história</a>'


def menu(atual):
    return "".join(f'<a href="{a}"{" aria-current=page" if a == atual else ""}>{n}</a>' for a, n in PAGINAS)


Path("index.html").write_text(molde("index.html", "Henrique Silva | Análise de dados, Python e automação", "Estudos de caso em dados com SQL e Python, automação em ambiente hospitalar e currículo que se monta para a sua vaga.", inicio, "inicio.js", menu_i, ld))
for a, t, d, c, j in [("caso-cancelamento.html", "Quem vai cancelar? | Henrique Silva", "Estudo de cancelamento com SQL e Python: 7.267 clientes, filtros para explorar e recomendação de por onde começar.", caso1, "cancelamento.js"),
                      ("caso-impressao.html", "Onde poupar papel? | Henrique Silva", "Estudo com dados simulados de um hospital: por que cobrar quem imprime mais não funciona e onde está a economia.", caso2, "impressao.js"),
                      ("caso-nvcups.html", "nvCUPS, estudo de caso | Henrique Silva", "Como criei um servidor de impressão auditado, com réplica ensaiada e rotinas automáticas, para uma unidade hospitalar.", caso3, "caso-nvcups.js"),
                      ("caso-margem.html", "Por que o lucro caiu? | Henrique Silva", "Estudo com dados simulados: como separar o peso de cada causa na queda do lucro e comparar cenários.", caso4, "margem.js")]:
    Path(a).write_text(molde(a, t, d, c, j, menu(a)))
Path("sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{SITE}/{'' if a == 'index.html' else a}</loc></url>\n" for a in [p for p, _ in PAGINAS] + TODAS) + "</urlset>\n")
Path("robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
