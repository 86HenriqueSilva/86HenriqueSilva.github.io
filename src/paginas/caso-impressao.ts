/** Estudo 2: papel em um hospital fictício. O visitante monta o plano e vê o efeito. */
import { $, el } from '../nucleo/base';
import { iniciarContato } from '../nucleo/contato';
import { iniciarNobreak } from '../nucleo/energia';
import { abrirEstudos, barras, br, mostrarSql } from '../componentes/graficos';

iniciarContato();
iniciarNobreak();
void abrirEstudos().then(({ impressao: c }) => {
  const fila = c.prioridade.linhas.map(l => [String(l[0]), +l[1]] as const),
    falta = new Set(fila.map(f => f[0])),
    hoje = +c.economia.linhas[0][1],
    total = fila.reduce((s, f) => s + f[1], 0),
    ligados = new Set<string>();
  barras(
    $('g-setores'),
    c.setores.linhas.map(l => ({
      nome: String(l[0]),
      nota: falta.has(String(l[0])) ? 'só frente' : 'já usa frente e verso',
      valor: +l[1],
      texto: br(+l[1]),
      forte: falta.has(String(l[0])),
    })),
  );
  mostrarSql($('s-setores'), c.setores);
  mostrarSql($('s-prioridade'), c.prioridade);
  const ver = () => {
    const g = fila.filter(f => ligados.has(f[0])).reduce((s, f) => s + f[1], 0);
    $('p-folhas').textContent = br(hoje - g);
    $('p-ganho').textContent = br(g);
    $('p-parte').textContent = br((g / total) * 100) + '%';
    barras(
      $('g-plano'),
      fila.map(([nome, v]) => ({ nome, valor: v, texto: br(v), forte: ligados.has(nome) })),
    );
    $('p-leitura').textContent = !ligados.size
      ? 'Escolha por onde começar.'
      : ligados.size === fila.length
        ? 'Plano completo. As duas últimas mudanças renderam bem menos que as duas primeiras.'
        : g / total > 0.65 && ligados.size <= 2
          ? `Com ${ligados.size} mudanças você já captura ${br((g / total) * 100)}% da economia possível.`
          : `Você capturou ${br((g / total) * 100)}% da economia possível com ${ligados.size} ${ligados.size > 1 ? 'mudanças' : 'mudança'}.`;
  };
  fila
    .map(f => f[0])
    .sort()
    .forEach(nome => {
      const b = el('button', nome);
      b.setAttribute('aria-pressed', 'false');
      b.onclick = () => {
        ligados.has(nome) ? ligados.delete(nome) : ligados.add(nome);
        b.setAttribute('aria-pressed', String(ligados.has(nome)));
        ver();
      };
      $('escolhas').append(b);
    });
  ver();
  barras(
    $('g-semana'),
    c.semana.linhas.map(l => ({
      nome: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'][+l[0] - 1],
      valor: +l[1],
      texto: br(+l[1]),
      forte: +l[0] > 5,
    })),
  );
  mostrarSql($('s-semana'), c.semana);
});
