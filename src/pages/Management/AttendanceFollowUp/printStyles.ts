/** Na impressão, só a ficha do caso aparece */
export const PRINT_CSS = `
        .case-print { display: none; }
        @media print {
          body * { visibility: hidden !important; }
          .case-print, .case-print * { visibility: visible !important; }
          .case-print { display: block !important; position: absolute; left: 0; top: 0; width: 100%; color: #000; background: #fff; font-family: 'Times New Roman', serif; }
          @page { size: A4 portrait; margin: 2cm; }
        }
      `;
