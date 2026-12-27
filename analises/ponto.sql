-- @situacao: onde cada marcação ausente na folha se perdeu
SELECT CASE WHEN b.relogio IS NULL THEN 'Não está em nenhum relógio'
            ELSE 'Está no relógio, não chegou à folha' END        AS situacao,
       COUNT(*)                                                  AS marcacoes,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1)        AS parte
FROM esperadas e
LEFT JOIN folha f    USING (pessoa, dia, tipo)
LEFT JOIN batidas b  USING (pessoa, dia, tipo)
WHERE f.pessoa IS NULL
GROUP BY situacao
ORDER BY marcacoes DESC;

-- @relogios: de que relógio saem as marcações perdidas no caminho
SELECT b.relogio,
       COUNT(*)                                                  AS batidas,
       COUNT(*) FILTER (f.pessoa IS NULL)                        AS perdidas,
       ROUND(100.0 * COUNT(*) FILTER (f.pessoa IS NULL) / COUNT(*), 1) AS taxa
FROM batidas b
LEFT JOIN folha f USING (pessoa, dia, tipo)
GROUP BY b.relogio
ORDER BY taxa DESC;

-- @troca: quantos entram por um relógio e saem por outro
SELECT COUNT(*)                                                  AS jornadas,
       COUNT(*) FILTER (e.relogio <> s.relogio)                  AS em_relogios_diferentes,
       ROUND(100.0 * COUNT(*) FILTER (e.relogio <> s.relogio) / COUNT(*), 1) AS parte
FROM batidas e
JOIN batidas s ON s.pessoa = e.pessoa AND s.dia = e.dia
              AND e.tipo = 'Entrada' AND s.tipo = 'Saída';
