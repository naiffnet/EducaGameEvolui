import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * No endereço publicado, quem chega sem conta aberta vai para o site, que começa pela escolha da etapa.
 * O "Já faço parte" do site abre o login com ?entrar e passa direto. Só vale onde o site vai junto (npm run build)
 * e só no endereço exato: há servidores que devolvem esta página para qualquer caminho, e o desvio se repetiria.
 */
const BASE = '/EducaGameEvolui/'
const abrirNoSite: Plugin = {
  name: 'abrir-no-site',
  transformIndexHtml: () => [{
    tag: 'script', injectTo: 'head-prepend',
    children: `try{if(location.pathname==='${BASE}'&&!location.search&&!location.hash&&!localStorage.getItem('lms_session_token')&&!localStorage.getItem('lms_current_user_id'))location.replace('${BASE}site/index.html')}catch(e){}`,
  }],
}

// https://vite.dev/config/
export default defineConfig(({ command, mode, isSsrBuild }) => {
  return {
    plugins: [react(), command === 'build' && mode === 'production' && !isSsrBuild && abrirNoSite],
    base: command === 'serve' ? '/' : BASE,
    // O servidor (vite build --ssr server/index.ts) não leva as imagens do app junto
    publicDir: isSsrBuild ? false : 'public',
  }
})
