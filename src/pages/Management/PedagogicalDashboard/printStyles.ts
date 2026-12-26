/** Impressão nas normas ABNT (NBR 10719 / NBR 14724) */
export const PRINT_CSS = `
        /* Escondido na tela normal do app */
        .abnt-document-print {
          display: none;
        }

        @media print {
          /* Esconder elementos de tela do aplicativo */
          .no-print, header, nav, aside, button, .sidebar, .btn {
            display: none !important;
          }

          /* Configuração da Página em Folha A4 e Margens ABNT (Superior 3cm, Esquerda 3cm, Inferior 2cm, Direita 2cm) */
          @page {
            size: A4 portrait;
            margin: 3cm 2cm 2cm 3cm;
          }

          body, #root, main {
            background: white !important;
            color: black !important;
            font-family: 'Times New Roman', Times, serif !important;
            font-size: 11pt !important;
            line-height: 1.5 !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
          }

          /* Mostrar exclusivamente o documento técnico ABNT */
          .abnt-document-print {
            display: block !important;
            visibility: visible !important;
            width: 100% !important;
            background: white !important;
            color: black !important;
          }

          .abnt-table {
            border-collapse: collapse !important;
            width: 100% !important;
          }

          .abnt-table th, .abnt-table td {
            border: 1px solid #000 !important;
            color: #000 !important;
          }
        }
      `;
