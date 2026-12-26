/** Laboratório: modelo de cancelamento, ponte de margem e relatório anonimizado. */
import { $, BaseChurn, carregar } from '../nucleo/base';
import { iniciarChurn } from '../componentes/churn';
import { iniciarContato } from '../nucleo/contato';
import { iniciarNobreak } from '../nucleo/energia';
import { iniciarMargem } from '../componentes/margem';
import { iniciarRelatorio } from '../componentes/relatorio';

iniciarContato();
iniciarNobreak();
iniciarMargem();
iniciarRelatorio();
carregar<BaseChurn>('churn')
  .then(iniciarChurn)
  .catch(e => {
    $('contatos').textContent = (e as Error).message;
  });
