/** Conta da página de gestores: só multiplica os números que a pessoa informa. Nada é enviado. */
const campo = (id: string) => document.getElementById(id) as HTMLInputElement;
const saidas = campo('saidas'), mensalidade = campo('mensalidade');
const reais = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

function calcular() {
  campo('saidas-valor').value = saidas.value;
  campo('mensalidade-valor').value = reais(+mensalidade.value);
  campo('perda').value = reais(+saidas.value * +mensalidade.value * 12);
  mensalidade.setAttribute('aria-valuetext', reais(+mensalidade.value));
}
for (const c of [saidas, mensalidade]) c.addEventListener('input', calcular);
calcular(); // o navegador pode restaurar os valores ao voltar para a página
