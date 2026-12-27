/** Testes das regras de cálculo. Uso, na raiz do projeto: node --test testes/*.test.mjs */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { build } from 'esbuild';

/** Compila um módulo TypeScript em memória e devolve o que ele exporta. */
async function importar(caminho) {
  const { outputFiles } = await build({ entryPoints: [caminho], bundle: true, format: 'esm', write: false });
  return import(`data:text/javascript,${encodeURIComponent(outputFiles[0].text)}`);
}

const margem = await importar('src/calculos/margem.ts');
const relevancia = await importar('src/calculos/relevancia.ts');
const onda = await importar('src/calculos/onda.ts');
const curriculo = JSON.parse(readFileSync('dados/curriculo.json', 'utf8'));

const REAL = { mix: 15, preco: 6, desconto: 5, custo: 8 };
const soma = objeto => Object.values(objeto).reduce((a, b) => a + b, 0);

test('os efeitos somam exatamente a variação do lucro', () => {
  for (const cenario of [
    REAL,
    { mix: 30, preco: 0, desconto: 15, custo: 20 },
    { mix: 0, preco: 15, desconto: 0, custo: 0 },
  ]) {
    const variacao = margem.resultado(cenario).lucro - margem.resultado(margem.SEM_MUDANCA).lucro;
    assert.ok(Math.abs(soma(margem.efeitos(cenario)) - variacao) < 1e-6);
  }
});

test('causa que não mudou tem efeito zero', () => {
  assert.equal(margem.efeitos({ ...REAL, desconto: 0 }).desconto, 0);
});

test('o desconto é a maior causa da queda, como o estudo afirma', () => {
  const [maior] = Object.entries(margem.efeitos(REAL)).sort((a, b) => a[1] - b[1]);
  assert.equal(maior[0], 'desconto');
});

test('quatro causas geram 24 ordens diferentes', () => {
  assert.equal(new Set(margem.ordens(margem.CAUSAS).map(String)).size, 24);
});

test('o foco principal da vaga pesa mais', () => {
  assert.ok(relevancia.peso(['dados'], ['dados', 'auto']) > relevancia.peso(['auto'], ['dados', 'auto']));
  assert.equal(relevancia.peso(['infra'], ['dados', 'auto']), 0);
});

test('em toda vaga, toda experiência mostra ao menos um item', () => {
  for (const vaga of curriculo.vagas) {
    for (const experiencia of curriculo.experiencias) {
      assert.ok(relevancia.escolherItens(experiencia.itens, vaga.focos, 2).length >= 1);
    }
  }
});

test('toda vaga cita apenas projetos cadastrados', () => {
  for (const vaga of curriculo.vagas) {
    for (const projeto of vaga.projetos) assert.ok(curriculo.projetos[projeto], `${vaga.id}: ${projeto}`);
  }
});

test('as três ondas têm o mesmo valor eficaz e o mesmo tanto de positivo e negativo', () => {
  const PASSOS = 100000;
  for (const forma of onda.FORMAS) {
    let soma = 0;
    let quadrados = 0;
    for (let i = 0; i < PASSOS; i++) {
      const v = onda.valor(forma, ((i + 0.5) / PASSOS) * 2 * Math.PI);
      soma += v;
      quadrados += v * v;
    }
    assert.ok(Math.abs(soma / PASSOS) < 1e-6, forma);
    assert.ok(Math.abs(Math.sqrt(quadrados / PASSOS) - Math.SQRT1_2) < 1e-3, forma);
  }
});
