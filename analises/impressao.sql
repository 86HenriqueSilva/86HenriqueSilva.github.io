-- Estudo de impressão (DuckDB). Base SIMULADA: nenhum setor ou número é real.

-- @setores: onde o papel se concentra?
SELECT setor,
       SUM(paginas)                                                AS paginas,
       ROUND(100.0 * SUM(paginas) / SUM(SUM(paginas)) OVER (), 1)  AS parte,
       ROUND(100.0 * SUM(SUM(paginas)) OVER (ORDER BY SUM(paginas) DESC) / SUM(SUM(paginas)) OVER (), 1) AS acumulado
FROM impressoes
GROUP BY setor
ORDER BY paginas DESC;

-- @economia: quanto papel o frente e verso evita, e quanto ainda falta
SELECT SUM(paginas)                                                AS paginas,
       SUM(CASE WHEN frente_verso THEN CEIL(paginas / 2.0) ELSE paginas END) AS folhas_hoje,
       SUM(CEIL(paginas / 2.0))                                    AS folhas_possiveis
FROM impressoes;

-- @prioridade: onde ligar primeiro
SELECT setor,
       SUM(paginas - CEIL(paginas / 2.0))                          AS folhas_a_poupar
FROM impressoes
WHERE NOT frente_verso
GROUP BY setor
ORDER BY folhas_a_poupar DESC;

-- @semana: quando dá para parar uma impressora
SELECT ISODOW(dia)                                                 AS dia_semana,
       ROUND(SUM(paginas) / COUNT(DISTINCT dia))                   AS media
FROM impressoes
GROUP BY dia_semana
ORDER BY dia_semana;
