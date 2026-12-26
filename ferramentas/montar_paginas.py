"""
Gera a página principal e os três estudos a partir de um molde único (Template Method).

Uso, na raiz do projeto: python3 ferramentas/montar_paginas.py
"""
from pathlib import Path
import json

SITE, V = "https://86henriquesilva.github.io", "20261226h"
TODAS = ["historia.html", "dulce.html", "aton.html", "nvcups.html", "laboratorio.html"]  # páginas mantidas à mão
PAGINAS = [("index.html", "Início"), ("caso-cancelamento.html", "Clientes"), ("caso-impressao.html", "Hospital"), ("caso-nvcups.html", "nvCUPS")]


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
    ("2024 até hoje", "Técnico de informática", "Hospital Nossa Senhora das Graças (Hospital Alfa), FGH", "Criei o nvCUPS, automatizei os avisos sonoros e contribuí para a acreditação ONA. Atendo o MV SOUL em 1º e 2º níveis."),
    ("2023", "Estágio em sistemas", "Gruner", "Automatizei em dupla o relatório de faturamento, com Python e Pandas."),
    ("2017 a 2023", "Consultor por conta própria", "H.info", "Servidores, redes e treinamento de equipes, com Windows, Linux, AWS e Docker."),
    ("2013 a 2016", "Analista de TI", "Ponto Forte Construções, filial Recife", "Implantei o firewall pfSense e cuidei de servidores e ERP."),
    ("2010 a 2013", "Analista de sistemas", "Instituto de Olhos do Recife", "Validei cobranças em XML, nos padrões TISS e TUSS, e mantive os dados dos sistemas de saúde."),
    ("2008 a 2010", "Técnico de bancada", "Tamar Informática", "Comecei pelo conserto de nobreaks."),
]
comp = "".join(f'<div><h3>{n}</h3><dl>' + "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in l) + "</dl></div>" for n, l in COMPETENCIAS)
exp = "".join(f'<li><b>{p}</b><div><h3>{c}</h3><p class="onde">{o}</p><p>{t}</p></div></li>' for p, c, o, t in EXPERIENCIA)

inicio = f'''<header class="heroi"><div class="in">
  <div class="fala"><h1>Descubro por que o número mudou. E construo o que resolve.</h1>
    <p class="lead">Sou Edson Henrique Ferreira da Silva. Trabalho com análise de dados, automação e infraestrutura, com vivência em hospitais, construção civil e consultoria.</p>
    <a class="btn escuro" href="#estudos">Ver os estudos</a><a class="btn contorno" href="#curriculo">Currículo por vaga</a></div>
  <figure class="achado"><figcaption>De cada dois clientes novos, um vai embora. Depois de quatro anos, sai menos de um em cada dez.</figcaption><svg id="curva" role="img" aria-label="Taxa de cancelamento por tempo de casa: 51% até 6 meses, 34,7% de 7 a 12, 28,1% de 13 a 24, 19,7% de 25 a 48 e 9,2% depois disso"></svg><p>Taxa de cancelamento por meses de casa. <a href="caso-cancelamento.html">Ver como cheguei aqui</a></p></figure>
</div></header>

<section class="band" id="estudos"><div class="in"><h2>Três perguntas, do problema à recomendação</h2>
  <ol class="casos">
    <li><a href="caso-cancelamento.html"><h3>Quem vai cancelar, e para quem ligar primeiro?</h3><p class="resposta">568 clientes ativos reúnem três sinais de risco. São 1 em cada 10, e é por eles que eu começaria.</p><p>Python, SQL e aprendizado de máquina, com a base pública de um desafio da Alura.</p><u>Ler o estudo</u></a></li>
    <li><a href="caso-impressao.html"><h3>Onde um hospital pode poupar papel?</h3><p class="resposta">Não é onde mais se imprime. Dois setores guardam 70% da economia que falta.</p><p>SQL, indicadores e um plano que você monta. Dados simulados.</p><u>Ler o estudo</u></a></li>
    <li><a href="caso-nvcups.html"><h3>Como trocar um servidor que não pode parar?</h3><p class="resposta">Com réplica ensaiada: cerca de 16 minutos para voltar, e a impressão continuou.</p><p>Linux, Python, PostgreSQL e Docker, em produção em uma unidade hospitalar.</p><u>Ler o estudo</u></a></li>
  </ol></div></section>

{curriculo}

<section class="band" id="competencias"><div class="in"><div class="cab"><h2>O que sei fazer, e onde provei</h2><p>Só entra aqui o que tem projeto, certificado ou uso no trabalho por trás.</p></div><div class="provas">{comp}</div></div></section>

<section class="band grafite" id="experiencia"><div class="in"><div class="cab"><h2>De consertar nobreak a explicar dados</h2><p>Mais de 15 anos em lugares onde o sistema não podia parar. Isso mudou minha forma de analisar: sei como o dado nasce e quem depende dele.</p></div><ol class="exp">{exp}</ol></div></section>

<section class="band eu" id="sobre"><div class="in duo"><img src="imagens/henrique.jpg" width="880" height="1100" loading="lazy" alt="Henrique, de óculos, blazer e gravata"><div><h2>Prazer, Henrique.</h2><p>Sou de Pernambuco. Fiz minha primeira faculdade depois de anos de prática, porque quis sair do suporte e chegar aos dados. Hoje curso Ciência da Computação.</p><p>Gosto de software livre, de documentar o que faço e de perguntas difíceis. Procuro uma equipe onde eu possa analisar, automatizar e ver o resultado sendo usado.</p><a class="btn escuro" href="historia.html">Conhecer minha história</a></div></div></section>

<section class="band nevoa" id="formacao"><div class="in"><h2>Formação e certificações</h2><div class="duas">
  <div><h3>Diplomas</h3><ul class="lisa"><li><b>Ciência da Computação</b>Wyden, em andamento</li><li><b>Análise e Desenvolvimento de Sistemas, tecnólogo</b>Uninassau, 2.000 h, 2025</li><li><b>Desenvolvimento de Sistemas, técnico</b>Escola Técnica FAT, 1.200 h, 2026</li><li><b>Marketing, técnico</b>Escola Técnica FAT, 800 h, 2025</li><li><b>Informática, técnico</b>Leiaut, com o professor Carielo, 1.130 h, 2009</li></ul></div>
  <div><h3>Certificações e cursos longos</h3><ul class="lisa"><li><b>Oracle Cloud Infrastructure 2025 Foundations Associate</b>Oracle, 2026</li><li><b>Google Data Analytics</b>8 cursos, 2024. <a href="https://coursera.org/verify/professional-cert/JKJ3ZJYKZZ8L">Verificar</a></li><li><b>IA aplicada à visão computacional</b>Facti e Softex, 240 h, 2024</li><li><b>Java</b>ADM&amp;TEC e Seteq, 440 h, 2022</li><li><b>Front-end</b>Softex Pernambuco, 276 h, 2023</li></ul></div></div>
  <h3 class="sub">Acervo completo</h3><div class="find"><input id="busca" type="search" placeholder="Buscar: python, sql, linux, 2024" aria-label="Buscar formação"><span id="conta" aria-live="polite"></span></div><ul class="all" id="lista"></ul></div></section>

<section class="band" id="mais"><div class="in"><h2>Outros projetos</h2><ul class="outros">
  <li><a href="dulce.html">D.U.L.C.E.</a><p>Estatística de loterias, com palpites gravados antes e conferidos depois. PostgreSQL, Docker e 276 testes.</p></li>
  <li><a href="aton.html">Aton</a><p>Coletor que ficou três dias desligado e recuperou sozinho os 30 sorteios que faltavam.</p></li>
  <li><a href="https://github.com/No-Country-simulation/G9-BR-TEAM-20">FinSight AI</a><p>Saúde financeira com aprendizado de máquina, em equipe, no hackathon ONE G9 de 2026. Fui o analista de dados.</p></li>
  <li><a href="https://github.com/86HenriqueSilva/execucao_de_audio_powershell">Avisos sonoros do hospital</a><p>Horários fixos, sorteio equilibrado e registro de cada execução, em PowerShell.</p></li>
  <li><a href="historia.html#visao">Visão computacional no navegador</a><p>Os passos de um reconhecedor facial, sem biblioteca e sem enviar imagem.</p></li></ul></div></section>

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
<h2>O modelo confirma</h2><p>Treinei um Random Forest e testei com 1.454 clientes que ele nunca tinha visto. Entre os 145 que ele apontou como mais arriscados, 103 tinham cancelado, ou 71%. Ligando ao acaso, seriam 37.</p><p><a href="laboratorio.html#churn">Testar o modelo com outros números</a></p>
<h2>O que eu recomendo</h2><ol class="reco"><li><b>Ligar primeiro para os 568 clientes com três sinais.</b> Eles representam cerca de 50 mil em mensalidades.</li><li><b>Oferecer contrato de um ano ainda nos primeiros seis meses,</b> quando metade dos novos vai embora.</li><li><b>Investigar a fibra óptica.</b> O dado mostra que esses clientes saem mais, mas não diz se é preço ou qualidade.</li><li><b>Medir com um grupo de controle.</b> Ligar para metade do grupo e comparar, para saber se a ação funciona.</li></ol>
<h2>O que este estudo não prova</h2><p>Ele mostra associação, e não causa. Quem escolhe contrato longo pode já ser mais fiel. Só o teste com grupo de controle separa as duas coisas.</p>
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
<div class="scroll" tabindex="0" role="group" aria-label="Tabela"><table class="tab"><caption>O que cada peça faz</caption><tbody><tr><th>CUPS em Ubuntu Server</th><td>Recebe e entrega as impressões com um padrão único de configuração</td></tr><tr><th>Python</th><td>Conta páginas, grava o registro e executa as rotinas</td></tr><tr><th>PostgreSQL</th><td>Guarda os registros, com prazo para apagar</td></tr><tr><th>FastAPI</th><td>Serve o painel, com entrada pela conta de rede da equipe</td></tr><tr><th>Docker</th><td>Separa teste e produção, e permite voltar de versão</td></tr></tbody></table></div>
<h2>Automação e monitoramento</h2><p>São 20 rotinas próprias, da checagem das filas a cada minuto ao relatório mensal. Pela agenda, passam de 23 mil execuções por dia. Uma delas restaura uma cópia de segurança toda semana, porque cópia nunca testada é só esperança.</p><p><a href="historia.html#hospital">Ver o relógio das rotinas</a></p>
<h2>O dia de desligar o principal</h2><p>Restaurei uma réplica em cerca de 16 minutos, desliguei o servidor principal e ela assumiu a impressão. Experimente:</p>
<div class="simula"><canvas id="rede" role="img" aria-label="Folhas saem dos setores, passam pelo servidor e chegam à impressora"></canvas><div class="barra"><button class="btn" id="desligar">Desligar o principal</button><p id="aviso" aria-live="polite">Tudo normal.</p><p><b id="paginas">0</b> folhas impressas</p></div></div><p class="nota">Simulação acelerada. No teste real, a troca foi feita manualmente.</p>
<h2>Os indicadores</h2><ul class="lista-ind"><li><b>Folhas, e não só páginas,</b> por impressora, setor e usuário.</li><li><b>Cobertura:</b> quanto do contador físico passou pelo servidor.</li><li><b>Falhas por equipamento,</b> para justificar manutenção ou troca.</li><li><b>Volume por hora,</b> para marcar parada fora do pico.</li></ul>
<h2>Os resultados até aqui</h2><ol class="reco"><li><b>Troca feita,</b> com o serviço antigo desligado.</li><li><b>Recuperação ensaiada ao vivo</b> e documentada.</li><li><b>Toda folha tem um código,</b> que permite achar a origem de um papel esquecido.</li><li><b>Registros apagados em 30 dias,</b> para guardar só o necessário.</li></ol>
<h2>O que ainda não posso afirmar</h2><p>Não divulgo percentual de economia de papel. A medição pelo novo sistema começou em dezembro de 2026, e o sistema antigo contava de outro jeito. Comparar os dois daria um número bonito e errado.</p>
<h2>Os próximos passos</h2><p>Fechar um trimestre medido com a mesma régua, definir metas por setor e levar o plano de redução de papel à gestão.</p>
<p class="codigo"><a href="nvcups.html">Mexer no painel de demonstração</a> <a href="caso-impressao.html">Ver o estudo de papel</a></p>
</article>
''' + CONTATO

pessoa = {"@context": "https://schema.org", "@type": "ProfilePage", "mainEntity": {"@type": "Person", "name": "Edson Henrique Ferreira da Silva", "alternateName": "Henrique Silva", "url": SITE, "image": f"{SITE}/imagens/henrique.jpg", "jobTitle": "Técnico de informática", "address": {"@type": "PostalAddress", "addressRegion": "PE", "addressCountry": "BR"}, "sameAs": ["https://www.linkedin.com/in/henriquesilvatech/", "https://github.com/86HenriqueSilva"], "knowsAbout": ["Análise de dados", "Python", "SQL", "Automação", "Linux"], "alumniOf": [{"@type": "CollegeOrUniversity", "name": "Uninassau"}]}}
ld = f'<script type="application/ld+json">{json.dumps(pessoa, ensure_ascii=False)}</script>\n'
menu_i = "".join(f'<a href="#{a}">{b}</a>' for a, b in (("estudos", "Estudos"), ("curriculo", "Currículo"), ("competencias", "Competências"), ("experiencia", "Experiência"), ("formacao", "Formação"), ("contato", "Contato"))) + '<a href="historia.html">Minha história</a>'


def menu(atual):
    return "".join(f'<a href="{a}"{" aria-current=page" if a == atual else ""}>{n}</a>' for a, n in PAGINAS)


Path("index.html").write_text(molde("index.html", "Henrique Silva | Análise de dados, automação e infraestrutura", "Estudos de caso em dados com SQL e Python, automação em ambiente hospitalar e currículo que se monta para a sua vaga.", inicio, "inicio.js", menu_i, ld))
for a, t, d, c, j in [("caso-cancelamento.html", "Quem vai cancelar? | Henrique Silva", "Estudo de cancelamento com SQL e Python: 7.267 clientes, filtros para explorar e recomendação de por onde começar.", caso1, "cancelamento.js"),
                      ("caso-impressao.html", "Onde poupar papel? | Henrique Silva", "Estudo com dados simulados de um hospital: por que cobrar quem imprime mais não funciona e onde está a economia.", caso2, "impressao.js"),
                      ("caso-nvcups.html", "nvCUPS, estudo de caso | Henrique Silva", "Como criei um servidor de impressão auditado, com réplica ensaiada e rotinas automáticas, para uma unidade hospitalar.", caso3, "caso-nvcups.js")]:
    Path(a).write_text(molde(a, t, d, c, j, menu(a)))
Path("sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{SITE}/{'' if a == 'index.html' else a}</loc></url>\n" for a in [p for p, _ in PAGINAS] + TODAS) + "</urlset>\n")
Path("robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
