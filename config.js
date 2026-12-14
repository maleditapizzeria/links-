/* =====================================================================
   MALEDITA PIZZERIA · PÁGINA DE LINKS (maleditapizzeria.com)
   ÚNICO lugar para colar os IDs de medição e ajustar horários e agenda.
   Campo vazio ('') = aquela ferramenta não carrega.
   ===================================================================== */
window.MALE_CONFIG = {

  /* ---------- 1. MEDIÇÃO (cole os IDs aqui) ---------- */
  // Google Analytics 4, propriedade no nome da Male. Formato: 'G-ABC123XYZ9'
  GA4_ID: 'G-L8N08QEPNH',
  // Pixel (conjunto de dados) da Meta no Business 1375180852689109. Só números: '123456789012345'
  PIXEL_ID: '1502682808595234',
  // Opcional: contêiner do Google Tag Manager ('GTM-ABC1234').
  // Se preenchido, a página carrega SÓ o GTM e manda os eventos para o dataLayer;
  // o GA4 e o Pixel passam a ser configurados dentro do GTM (os dois campos acima ficam vazios).
  GTM_ID: '',

  /* ---------- 2. PRÉVIA ----------
     true  = mostra a faixa "prévia" e marca o que está a confirmar.
     false = versão de lançamento (só depois do sim da Jessika e com as fontes oficiais). */
  PREVIA: false,

  /* ---------- 3. HORÁRIOS ---------- */
  HORARIO_SEMANA: '18h30 às 23h',   // segunda a sexta (horário do perfil no Instagram)
  HORARIO_FIM_DE_SEMANA: '18h30 às 23h',      // sábado e domingo: A CONFIRMAR com a Jenni (ex.: '18h30 às 23h')

  /* ---------- 4. WHATSAPP ---------- */
  WHATSAPP_NUMERO: '5527993128867', // Central Maledita (os números das unidades ficam no index.html, em data-wa)
  WHATSAPP_TEXTO: 'Oi, Male! Vim pela página de links.', // mensagem pré-preenchida (aprovada pela Jessika em 13/12/2026)

  /* ---------- 5. PROMOÇÕES (semana nova, a partir de 04/01/2027) ---------- */
  AVISO_PROMO: 'Promoção não cumulativa com outros benefícios.',
  PROMOS: {
    p2l3:   { titulo: 'Pague 2, leve 3', regra: 'A cada 2 pizzas pagas, ganhe 1: Margherita, Calabresa ou Marinara. No iFood, vale só na Male aberta no dia.' },
    vinho:  { titulo: 'Quinta do vinho', regra: 'Taça de vinho em dobro e rolha free.' },
    happy:  { titulo: 'Happy hour', regra: 'Drinks com 50% off das 18h30 às 20h30.' },
    chopp:  { titulo: 'Chopp em dobro', regra: '' }
  },

  /* Agenda da semana nova (a partir de 04/01/2027). Hoje a página NÃO mostra agenda nem promoções
     (igual ao Linktree). Em 04/01 a Jessika decide se a agenda volta para a página. */
  /* Agenda: 1 = segunda ... 7 = domingo. promo: chave de PROMOS ou null. */
  AGENDA: {
    1: { castanheiras: { aberta: true,  promo: 'p2l3' },  itaparica: { aberta: false } },
    2: { castanheiras: { aberta: false },                 itaparica: { aberta: true,  promo: 'p2l3' } },
    3: { castanheiras: { aberta: true,  promo: 'p2l3' },  itaparica: { aberta: true,  promo: 'p2l3' } },
    4: { castanheiras: { aberta: true,  promo: 'vinho' }, itaparica: { aberta: true,  promo: 'vinho' } },
    5: { castanheiras: { aberta: true,  promo: 'happy' }, itaparica: { aberta: true,  promo: 'chopp' } },
    6: { castanheiras: { aberta: true,  promo: null },    itaparica: { aberta: true,  promo: null } },
    7: { castanheiras: { aberta: true,  promo: null },    itaparica: { aberta: true,  promo: null } }
  }
};
