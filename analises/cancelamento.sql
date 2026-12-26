-- Estudo de cancelamento, Telecom X (DuckDB)
-- Cada bloco responde a uma pergunta. O nome depois de "-- @" é usado por gerar.py.

-- @panorama: quantos clientes, quantos cancelaram e quanto da receita mensal foi embora
SELECT COUNT(*)                                          AS clientes,
       COUNT(*) FILTER (Evasao = 'Sim')                  AS cancelaram,
       ROUND(100.0 * AVG((Evasao = 'Sim')::INT), 1)      AS taxa,
       ROUND(100.0 * SUM(Valor_Mensal) FILTER (Evasao = 'Sim') / SUM(Valor_Mensal), 1) AS receita_perdida
FROM clientes;

-- @contrato: o tipo de contrato muda o risco?
SELECT Tipo_Contrato                                     AS contrato,
       COUNT(*)                                          AS clientes,
       ROUND(100.0 * AVG((Evasao = 'Sim')::INT), 1)      AS taxa
FROM clientes
GROUP BY contrato
ORDER BY taxa DESC;

-- @tempo: em que momento o cliente sai?
SELECT CASE WHEN Meses_Contrato <= 6  THEN '1. até 6 meses'
            WHEN Meses_Contrato <= 12 THEN '2. 7 a 12'
            WHEN Meses_Contrato <= 24 THEN '3. 13 a 24'
            WHEN Meses_Contrato <= 48 THEN '4. 25 a 48'
            ELSE '5. mais de 48' END                     AS tempo,
       COUNT(*)                                          AS clientes,
       ROUND(100.0 * AVG((Evasao = 'Sim')::INT), 1)      AS taxa
FROM clientes
GROUP BY tempo
ORDER BY tempo;

-- @controle: o contrato mensal pesa mesmo entre clientes com o mesmo tempo de casa?
SELECT CASE WHEN Meses_Contrato <= 12 THEN 'até 12 meses'
            WHEN Meses_Contrato <= 24 THEN '13 a 24'
            ELSE 'mais de 24' END                        AS tempo,
       ROUND(100.0 * AVG((Evasao = 'Sim')::INT) FILTER (Tipo_Contrato =  'Mês a mês'), 1) AS mensal,
       ROUND(100.0 * AVG((Evasao = 'Sim')::INT) FILTER (Tipo_Contrato <> 'Mês a mês'), 1) AS anual_ou_mais,
       COUNT(*) FILTER (Tipo_Contrato <> 'Mês a mês')    AS clientes_anual
FROM clientes
GROUP BY tempo
ORDER BY MIN(Meses_Contrato);

-- @alvo: quem ainda é cliente e reúne os três sinais de risco
WITH risco AS (
  SELECT *, (Tipo_Contrato = 'Mês a mês')::INT
          + (Tipo_Internet = 'Fibra óptica')::INT
          + (Metodo_Pagamento = 'Cheque eletrônico')::INT AS sinais
  FROM clientes)
SELECT sinais,
       COUNT(*)                                          AS clientes,
       ROUND(100.0 * AVG((Evasao = 'Sim')::INT), 1)      AS taxa,
       COUNT(*) FILTER (Evasao = 'Não')                  AS ainda_clientes,
       ROUND(SUM(Valor_Mensal) FILTER (Evasao = 'Não'))  AS receita_mensal_em_jogo
FROM risco
GROUP BY sinais
ORDER BY sinais DESC;
