/** Estudo 3: engenharia do nvCUPS, com a troca de servidor para experimentar. */
import { iniciarContato } from '../nucleo/contato';
import { iniciarNobreak } from '../nucleo/energia';
import { iniciarImpressao } from '../componentes/impressao';
import { iniciarPedido } from '../componentes/pedido';
iniciarContato();
iniciarNobreak();
iniciarImpressao();
iniciarPedido();
