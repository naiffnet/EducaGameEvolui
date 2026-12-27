/** Aviso ao dono pelo Resend: só diz quantos pedidos há */
export function avisarPorEmail(chave: string, para: string, de = 'onboarding@resend.dev') {
  return async (quantos: number): Promise<void> => {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(3000),
      headers: { Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: de, to: [para], subject: 'Pedido de demonstração novo', text: `Há ${quantos} pedido(s) novo(s). Abra o painel do Supabase, schema site, pedidos_abertos.` }),
    });
    if (!r.ok) throw new Error(`Resend ${r.status}`);
  };
}
