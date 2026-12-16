/* Página de links da Male: agenda do dia, seleção de unidade, consentimento (LGPD) e medição.
   IDs, horários e agenda ficam no config.js. Este arquivo não precisa ser editado. */
(function () {
  'use strict';
  var C = window.MALE_CONFIG || {};
  var DIAS = ['', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
  var NOME = { castanheiras: 'Castanheiras', itaparica: 'Itaparica' };
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  if (C.PREVIA) document.body.classList.add('em-previa');

  /* ---------- Dia da semana no horário de Brasília (1 = segunda ... 7 = domingo) ---------- */
  function diaHoje() {
    var teste = new URLSearchParams(location.search).get('dia'); // ?dia=1..7 para conferir a agenda
    if (teste && /^[1-7]$/.test(teste)) return +teste;
    try {
      var nome = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'America/Sao_Paulo' }).format(new Date());
      return { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[nome];
    } catch (e) { var d = new Date().getDay(); return d === 0 ? 7 : d; }
  }
  var HOJE = diaHoje();
  var AG = C.AGENDA || {};

  function horario(dia) {
    var h = dia >= 6 ? C.HORARIO_FIM_DE_SEMANA : C.HORARIO_SEMANA;
    if (h) return 'das ' + h;
    return C.PREVIA ? '<span class="pendente">horário a confirmar</span>' : '';
  }
  function proximaAbertura(unid, dia) {
    for (var i = 1; i <= 7; i++) {
      var d = ((dia - 1 + i) % 7) + 1;
      if (AG[d] && AG[d][unid] && AG[d][unid].aberta) return i === 1 ? 'amanhã' : DIAS[d].toLowerCase();
    }
    return '';
  }

  /* ---------- Bloco "Hoje" ---------- */
  function montarHoje() {
    var el = $('#hoje'), a = AG[HOJE];
    if (!el || !a) return;
    var temPromo = false, html = '<p class="rotulo">Hoje é</p><p class="dia">' + DIAS[HOJE] + '</p><ul>';
    ['castanheiras', 'itaparica'].forEach(function (u) {
      var s = a[u] || {};
      html += '<li><p class="unid">Male ' + NOME[u] + '</p>';
      if (!s.aberta) {
        html += '<p class="estado">Fechada hoje. Abre ' + proximaAbertura(u, HOJE) + '.</p>';
      } else {
        html += '<p class="estado">Aberta ' + horario(HOJE) + '</p>';
        var p = s.promo && C.PROMOS && C.PROMOS[s.promo];
        if (p) {
          temPromo = true;
          html += '<p class="promo">' + esc(p.titulo) + '</p>' + (p.regra ? '<p class="regra">' + esc(p.regra) + '</p>' : '');
          if (C.PREVIA && s.promo === 'p2l3') html += '<span class="pendente">nome da promoção a confirmar</span>';
        }
      }
      html += '</li>';
    });
    html += '</ul>' + (temPromo ? '<p class="aviso">' + esc(C.AVISO_PROMO) + '</p>' : '');
    el.innerHTML = html;
    el.hidden = false;

    // Aviso de "fechada hoje" dentro da aba da unidade
    ['castanheiras', 'itaparica'].forEach(function (u) {
      var f = document.querySelector('[data-fechada="' + u + '"]');
      if (f && a[u] && !a[u].aberta) {
        f.textContent = 'Fechada hoje. Abre ' + proximaAbertura(u, HOJE) + '. Dá para reservar para outro dia.';
        f.classList.add('ativa');
      }
    });
  }

  /* ---------- Agenda da semana ---------- */
  function montarSemana() {
    var ol = $('#semana');
    if (!ol) return;
    var html = '';
    for (var d = 1; d <= 7; d++) {
      var a = AG[d]; if (!a) continue;
      html += '<li' + (d === HOJE ? ' class="hoje-linha" aria-current="date"' : '') + '><span class="d">' + DIAS[d] + '</span>';
      ['castanheiras', 'itaparica'].forEach(function (u) {
        var s = a[u] || {};
        var p = s.promo && C.PROMOS && C.PROMOS[s.promo];
        var txt = !s.aberta ? '<span class="fech">fechada</span>' : (p ? esc(p.titulo) : 'aberta');
        html += '<span class="u"><b>' + NOME[u] + ':</b> ' + txt + '</span>';
      });
      if (d >= 6 && !C.HORARIO_FIM_DE_SEMANA && C.PREVIA) html += '<span class="u"><span class="pendente">horário a confirmar</span></span>';
      html += '</li>';
    }
    ol.innerHTML = html;
    var av = $('#aviso-agenda'); if (av && C.AVISO_PROMO) av.textContent = C.AVISO_PROMO;
  }

  /* ---------- Seleção de unidade ---------- */
  function escolher(u, foco) {
    document.querySelectorAll('.seletor button').forEach(function (b) {
      var sel = b.getAttribute('data-unidade') === u;
      b.setAttribute('aria-selected', sel ? 'true' : 'false');
      b.tabIndex = sel ? 0 : -1;
      if (sel && foco) b.focus();
    });
    document.querySelectorAll('.unidade').forEach(function (p) { p.hidden = p.id !== u; });
  }
  function montarSeletor() {
    var a = AG[HOJE] || {};
    // Abre na unidade aberta hoje; se as duas abrem, Castanheiras.
    var inicial = (a.castanheiras && !a.castanheiras.aberta) ? 'itaparica' : 'castanheiras';
    var pedida = new URLSearchParams(location.search).get('unidade'); // ?unidade=itaparica (ex.: anúncio de uma unidade)
    if (pedida === 'itaparica' || pedida === 'castanheiras') inicial = pedida;
    escolher(inicial);
    var botoes = document.querySelectorAll('.seletor button');
    botoes.forEach(function (b) {
      b.addEventListener('click', function () { escolher(b.getAttribute('data-unidade')); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          escolher(b.getAttribute('data-unidade') === 'castanheiras' ? 'itaparica' : 'castanheiras', true);
          e.preventDefault();
        }
      });
    });
  }

  /* ---------- WhatsApp com mensagem pré-preenchida ---------- */
  // Vale para todos os WhatsApp do bloco "Fale conosco" (central e unidades): número em data-wa
  document.querySelectorAll('a[data-wa]').forEach(function (wa) {
    wa.href = 'https://wa.me/' + wa.getAttribute('data-wa') + (C.WHATSAPP_TEXTO ? '?text=' + encodeURIComponent(C.WHATSAPP_TEXTO) : '');
  });

  /* ---------- Avisos com prazo: some no dia indicado em data-ate (AAAA-MM-DD) ---------- */
  document.querySelectorAll('[data-ate]').forEach(function (el) {
    if (new Date() >= new Date(el.getAttribute('data-ate') + 'T00:00:00')) el.hidden = true;
  });

  /* ---------- Origem da visita: UTMs de entrada (bio, stories, anúncio) ---------- */
  var CHAVES = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  function lerOrigem() {
    var q = new URLSearchParams(location.search), o = {};
    CHAVES.forEach(function (k) { var v = q.get(k); if (v) o[k] = v.slice(0, 100); });
    try {
      if (Object.keys(o).length) sessionStorage.setItem('male_origem', JSON.stringify(o));
      else o = JSON.parse(sessionStorage.getItem('male_origem') || '{}');
    } catch (e) {}
    var ref = '';
    try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
    o.origem = o.utm_source || (/instagram/i.test(ref + ' ' + navigator.userAgent) ? 'instagram_sem_utm' : (ref || 'direto'));
    return o;
  }
  var ORIGEM = lerOrigem();

  /* ---------- Repasse da origem para a reserva (Dionísio) e para o cardápio e a retirada (Takeat) ----------
     UTMs vão sempre (dizem só qual campanha trouxe a visita). O fbclid, que identifica o clique no anúncio,
     só é guardado e repassado depois do aceite de cookies. iFood, mapa e WhatsApp não recebem nada. */
  var REPASSA = /(^|\.)(reservation-dionisio-crm\.web\.app|takeat\.app)$/;
  function repassarOrigem() {
    var fb = '';
    if (medindo) {
      fb = (new URLSearchParams(location.search).get('fbclid') || '').slice(0, 500);
      try {
        if (fb) sessionStorage.setItem('male_fbclid', fb);
        else fb = sessionStorage.getItem('male_fbclid') || '';
      } catch (e) {}
    }
    document.querySelectorAll('a[data-evento]').forEach(function (a) {
      var u;
      try { u = new URL(a.href); } catch (e) { return; }
      if (!REPASSA.test(u.hostname)) return;
      CHAVES.forEach(function (k) { if (ORIGEM[k]) u.searchParams.set(k, ORIGEM[k]); });
      if (fb) u.searchParams.set('fbclid', fb);
      a.href = u.href;
    });
  }

  /* ---------- Consentimento (LGPD) ---------- */
  var CHAVE = 'male_consentimento_v1', UM_ANO = 365 * 864e5;
  function lerConsent() {
    try { var c = JSON.parse(localStorage.getItem(CHAVE)); if (c && Date.now() - c.t < UM_ANO) return c.v; } catch (e) {}
    return null;
  }
  function gravarConsent(v) { try { localStorage.setItem(CHAVE, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {} }

  var ok = {
    ga4: /^G-[A-Z0-9]{6,}$/.test(C.GA4_ID || ''),
    pixel: /^\d{10,20}$/.test(C.PIXEL_ID || ''),
    gtm: /^GTM-[A-Z0-9]{4,}$/.test(C.GTM_ID || '')
  };
  var medindo = false;
  repassarOrigem();

  function script(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }

  function ligarMedicao() {
    if (medindo) return;
    medindo = true;
    repassarOrigem(); // agora com o fbclid
    window.gtag('consent', 'update', { ad_storage: 'granted', analytics_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' });
    if (ok.gtm) {
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      script('https://www.googletagmanager.com/gtm.js?id=' + C.GTM_ID);
      window.dataLayer.push(Object.assign({ event: 'origem_visita' }, ORIGEM));
      return;
    }
    if (ok.ga4) {
      script('https://www.googletagmanager.com/gtag/js?id=' + C.GA4_ID);
      window.gtag('js', new Date());
      window.gtag('config', C.GA4_ID, { origem: ORIGEM.origem });
    }
    if (ok.pixel) {
      /* Código-base oficial do Pixel da Meta */
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0;
        t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('consent', 'grant');
      window.fbq('init', C.PIXEL_ID);
      window.fbq('track', 'PageView');
    }
  }

  var caixa = $('#cookies');
  function mostrarAviso(m) { if (caixa) caixa.hidden = !m; }
  $('#aceitar') && $('#aceitar').addEventListener('click', function () { gravarConsent('aceito'); mostrarAviso(false); ligarMedicao(); });
  $('#recusar') && $('#recusar').addEventListener('click', function () {
    var estava = medindo;
    gravarConsent('recusado'); mostrarAviso(false);
    try { sessionStorage.removeItem('male_fbclid'); } catch (e) {}
    if (estava) { // revogou depois de aceitar: desliga e recarrega sem as ferramentas
      window.gtag('consent', 'update', { ad_storage: 'denied', analytics_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
      if (window.fbq) window.fbq('consent', 'revoke');
      location.reload();
    }
  });
  $('#abrir-cookies') && $('#abrir-cookies').addEventListener('click', function () { mostrarAviso(true); });

  // Na prévia sem IDs o aviso aparece igual, para a Jessika ver; nada é carregado.
  var c = lerConsent();
  // Sem nenhum ID de medição no config.js, o aviso não aparece (não há cookies para pedir).
  var temMedicao = ok.ga4 || ok.pixel || ok.gtm;
  var bt = $('#abrir-cookies'); if (bt && !temMedicao) bt.hidden = true;
  if (temMedicao) { if (c === 'aceito') ligarMedicao(); else if (c === null) mostrarAviso(true); }

  /* ---------- Eventos de clique ----------
     Nome do evento = canal_unidade (reserva_castanheiras, ifood_itaparica, whatsapp_central, telefone_itaparica...).
     Pixel: evento padrão da Meta por canal + parâmetros. */
  var PADRAO_META = { reserva: 'Schedule', ifood: 'InitiateCheckout', retirada: 'InitiateCheckout', cardapio: 'ViewContent', whatsapp: 'Contact', telefone: 'Contact', mapa: 'FindLocation' };

  function registrar(a) {
    var ev = a.getAttribute('data-evento'), canal = a.getAttribute('data-canal'), unid = a.getAttribute('data-unidade');
    var dia = AG[HOJE] || {};
    var p = Object.assign({
      canal: canal,
      unidade: unid,
      dia_semana: ['', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'][HOJE],
      unidade_aberta_hoje: unid === 'geral' ? 'n/a' : (dia[unid] && dia[unid].aberta ? 'sim' : 'nao'),
      link_url: a.href.split('?')[0]
    }, ORIGEM);
    if (ok.gtm) { window.dataLayer.push(Object.assign({ event: ev }, p)); return true; }
    var enviou = false;
    if (ok.ga4 && window.gtag) { window.gtag('event', ev, Object.assign({ transport_type: 'beacon' }, p)); enviou = true; }
    if (ok.pixel && window.fbq) {
      window.fbq('track', PADRAO_META[canal] || 'Lead', Object.assign({ content_name: ev, content_category: canal }, p), { eventID: ev + '-' + Date.now() });
      enviou = true;
    }
    return enviou;
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-evento]');
    if (!a) return;
    if (!medindo) return; // sem consentimento: segue o link sem medir
    var enviou = registrar(a);
    // Dá tempo de o evento sair antes de trocar de página (navegador do Instagram fecha rápido)
    if (enviou && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      var url = a.href;
      setTimeout(function () { location.href = url; }, 300);
    }
  });

  montarHoje();
  montarSemana();
  montarSeletor();
})();
