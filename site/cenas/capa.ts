import { foto, type Foto } from './imagens.ts';

type Botao = readonly [texto: string, href: string];

interface Capa {
  /** Etiqueta acima do título: o que é o produto ou o assunto */
  publico: string;
  titulo: string;
  lide: string;
  acoes: readonly [Botao, Botao?];
  nota: string;
  imagem: Foto;
}

/** Abertura das páginas de quem contrata: gente de verdade, sem personagens */
export const capa = ({ publico, titulo, lide, acoes, nota, imagem }: Capa): string => `<section class="capa" aria-labelledby="t-abertura">
  <div class="dentro">
  <div class="capa-texto">
    <p class="para-quem">${publico}</p>
    <h1 id="t-abertura">${titulo}</h1>
    <p class="lide">${lide}</p>
    <div class="acoes">${acoes.map((a, i) => a && `<a class="botao${i ? ' botao-linha' : ''}" href="${a[1]}">${a[0]}</a>`).join('')}</div>
    <p class="nota">${nota}</p>
  </div>
  ${foto(imagem, { prioridade: true })}
  </div>
</section>`;
