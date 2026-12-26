/** Laboratório: modelo de cancelamento, ponte de margem e relatório anonimizado. */
import { $, BaseChurn, carregar } from '../base';
import { iniciarChurn } from '../churn';
import { iniciarContato } from '../contato';
import { iniciarNobreak } from '../energia';
import { iniciarMargem } from '../margem';
import { iniciarRelatorio } from '../relatorio';

iniciarContato(); iniciarNobreak(); iniciarMargem(); iniciarRelatorio();
carregar<BaseChurn>('churn').then(iniciarChurn).catch(e => { $('contatos').textContent = (e as Error).message; });
