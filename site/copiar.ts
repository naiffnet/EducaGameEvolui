/** "Copiar link": o botão nasce escondido no HTML e só aparece quando este script roda */
for (const botao of document.querySelectorAll<HTMLButtonElement>('[data-copiar]')) {
  const link = botao.dataset.copiar ?? '';
  const aviso = botao.closest('.acoes')?.parentElement?.querySelector('[role="status"]');
  if (!aviso) continue;
  botao.hidden = false;
  botao.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(link);
      aviso.textContent = 'Link copiado. Agora é só colar na conversa ou no e-mail.';
    } catch {
      aviso.textContent = `Não deu para copiar. Selecione o endereço e copie: ${link}`;
    }
  });
}
