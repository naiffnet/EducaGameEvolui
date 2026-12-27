import { AVISO_VERSAO, donoCompleto, lerDono } from './site.config.ts';

const dono = lerDono(import.meta.env);

const API = ((import.meta.env.VITE_PEDIDOS_URL as string | undefined) ?? '').replace(/\/$/, '');
// Mantém o processamento em São Paulo; por consulta, porque é chamada entre origens
const url = (caminho = '') => `${API}${caminho}?forceFunctionRegion=sa-east-1`;
const ORIGENS = ['inicio', 'gestores', 'secretarias', 'seguranca', 'acesso'];
/** Problema escolhido em gestores.html (?tema=…): já entra escrito no pedido, e a pessoa pode mudar */
const TEMAS = new Map(Object.entries({
  faltas: 'Alunos faltando e risco de abandono.', familias: 'Aproximar as famílias da escola.', caixa: 'Organizar o dinheiro da escola.',
  interesse: 'Recuperar o interesse das turmas.', bncc: 'Acompanhar a BNCC na prática.', planilhas: 'Sair das planilhas espalhadas.',
}));
const PRAZO_MS = 20_000;
const SEM_CONFIRMACAO = 'Não temos confirmação de que o seu pedido chegou. Tente de novo: enviar outra vez não duplica o pedido.';

const pega = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const form = pega<HTMLFormElement>('pedido');
const campos = pega<HTMLFieldSetElement>('pedido-campos');
const botao = pega<HTMLButtonElement>('pedido-enviar');
const aviso = pega('pedido-aviso');
const sucesso = pega('pedido-sucesso');
const inicio = performance.now();
pega<HTMLTextAreaElement>('mensagem').value = TEMAS.get(new URLSearchParams(location.search).get('tema') ?? '') ?? '';
let id = '';
let conteudoAnterior = '';
let enviando = false;

const valores = () => Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()]));

function mostrarAviso(texto: string, focar = true) {
  aviso.replaceChildren(Object.assign(document.createElement('p'), { textContent: texto }));
  if (dono.email) {
    const v = valores();
    const corpo = !v.nome ? '' : `Nome: ${v.nome}\nEscola: ${v.escola}\nCidade e estado: ${v.cidadeUf}\nE-mail: ${v.email}\nTelefone: ${v.telefone}\n\n${v.mensagem}`;
    const link = document.createElement('a');
    link.href = `mailto:${dono.email}?subject=${encodeURIComponent('Pedido de demonstração')}&body=${encodeURIComponent(corpo)}`;
    link.textContent = 'Escrever por e-mail';
    const nota = document.createElement('p');
    nota.textContent = `O pedido só segue quando você enviar a mensagem no seu e-mail. Endereço: ${dono.email}`;
    aviso.append(link, nota);
  }
  aviso.hidden = false;
  if (focar) aviso.focus();
}

function mostrarErros(erros: Record<string, string>) {
  let primeiro: HTMLElement | null = null;
  for (const [nome, texto] of Object.entries(erros)) {
    const campo = form.elements.namedItem(nome);
    const lugar = document.getElementById(`${nome}-erro`);
    if (!(campo instanceof HTMLElement) || !lugar) continue;
    campo.setAttribute('aria-invalid', 'true');
    lugar.textContent = texto;
    primeiro ??= campo;
  }
  if (primeiro) primeiro.focus();
  else mostrarAviso(Object.values(erros)[0] ?? 'Recarregue a página e tente de novo.');
}

function limparErros() {
  aviso.hidden = true;
  for (const e of form.querySelectorAll('[aria-invalid]')) e.removeAttribute('aria-invalid');
  for (const e of form.querySelectorAll('[id$="-erro"]')) e.textContent = '';
}

async function enviar() {
  if (enviando) return;
  limparErros();
  // Confere no aparelho com as mensagens de data-erro; o servidor confere tudo de novo
  const invalidos = [...form.querySelectorAll<HTMLInputElement>('[name]')].filter(c => !c.checkValidity());
  if (invalidos.length) return mostrarErros(Object.fromEntries(invalidos.map(c => [c.name, c.dataset.erro ?? 'Confira este campo.'])));
  const v = valores();
  // Mesmo conteúdo = mesmo pedido (reenviar não duplica); conteúdo corrigido = pedido novo
  const conteudo = JSON.stringify(v);
  if (conteudo !== conteudoAnterior) { id = crypto.randomUUID(); conteudoAnterior = conteudo; }
  const de = new URLSearchParams(location.search).get('de') ?? '';

  enviando = true;
  campos.disabled = true;
  botao.textContent = 'Enviando…';
  let erros: Record<string, string> | null = null;
  let falha = '';
  try {
    const r = await fetch(url(), {
      method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(PRAZO_MS),
      body: JSON.stringify({ ...v, id, origem: ORIGENS.includes(de) ? de : 'direto', avisoVersao: AVISO_VERSAO, tempoMs: Math.round(performance.now() - inicio) }),
    });
    const corpo = await r.json() as { ok?: boolean; protocolo?: string; error?: string; campos?: Record<string, string> };
    // Só há sucesso com 201 E protocolo: qualquer outra coisa é falha
    if (r.status === 201 && corpo.ok === true && corpo.protocolo) {
      pega('pedido-protocolo').textContent = corpo.protocolo;
      form.reset();
      form.hidden = true;
      pega('pedido-abertura').hidden = true;
      sucesso.hidden = false;
      pega('pedido-sucesso-titulo').focus();
      return;
    }
    if (r.status === 422 && corpo.campos) erros = corpo.campos;
    else if (r.status >= 400 && r.status < 500) falha = corpo.error ?? 'O pedido não foi registrado.';
    else falha = SEM_CONFIRMACAO;
  } catch {
    falha = SEM_CONFIRMACAO;
  } finally {
    enviando = false;
    campos.disabled = false;
    botao.textContent = 'Pedir demonstração';
  }
  if (erros) mostrarErros(erros);
  else mostrarAviso(`${falha} O que você escreveu continua aqui.`);
}

// Sem responsável e e-mail definidos, o aviso de privacidade está incompleto: não recebe dados
if (!API || !donoCompleto(dono)) {
  // Campos que não aceitam texto confundem: fica só o aviso
  campos.hidden = true;
  mostrarAviso('O formulário ainda não está recebendo pedidos.', false);
} else {
  campos.disabled = false;
  form.addEventListener('submit', e => { e.preventDefault(); void enviar(); });
  // Descobre a queda antes de a pessoa preencher tudo
  form.addEventListener('focusin', () => {
    fetch(url('/saude'), { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(PRAZO_MS) })
      .then(r => { if (!r.ok) throw new Error(); })
      .catch(() => { pega('pedido-instavel').hidden = false; });
  }, { once: true });
}
