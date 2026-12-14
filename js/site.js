/* Cheirinho Bom · comportamento do site (JS puro, sem bibliotecas) */
(function () {
  'use strict';

  var raiz = document.documentElement;
  var poucoMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(seletor, base) { return (base || document).querySelector(seletor); }
  function $$(seletor, base) { return Array.prototype.slice.call((base || document).querySelectorAll(seletor)); }
  function limitar(n, min, max) { return Math.min(max, Math.max(min, n)); }

  /* ------------------------------------------------------------------
     1. Decoração da época + seletor "Prévia"
     A data já foi lida no <head> (Natal 20/11–25/12, Ano Novo 26/12–31/12).
     Aqui só cuidamos do seletor e do endereço ?tema=natal|ano-novo|normal.
  ------------------------------------------------------------------ */
  var NOMES = { 'natal': 'Natal', 'ano-novo': 'Ano Novo', 'normal': 'Normal' };
  var COR_DO_NAVEGADOR = { 'natal': '#4A0A17', 'ano-novo': '#110A22', 'normal': '#FFF4F6' };

  var previa = $('[data-previa]');
  var previaBotao = previa && $('.previa__botao', previa);
  var previaOpcoes = previa && $('.previa__opcoes', previa);
  var previaAtual = previa && $('[data-previa-atual]', previa);
  var metaCor = $('meta[name="theme-color"]');

  function mostrarTema(tema, gravarNoEndereco) {
    if (!NOMES[tema]) return;
    raiz.setAttribute('data-tema', tema);
    if (metaCor) metaCor.setAttribute('content', COR_DO_NAVEGADOR[tema]);
    if (previaAtual) previaAtual.textContent = ': ' + NOMES[tema];
    $$('[data-tema-botao]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-tema-botao') === tema ? 'true' : 'false');
    });
    if (gravarNoEndereco && window.history && history.replaceState) {
      try {
        var url = new URL(window.location.href);
        url.searchParams.set('tema', tema);
        history.replaceState(null, '', url.toString());
      } catch (e) { /* segue sem alterar o endereço */ }
    }
  }

  function abrirPrevia(abrir) {
    if (!previa) return;
    previaOpcoes.hidden = !abrir;
    previaBotao.setAttribute('aria-expanded', abrir ? 'true' : 'false');
  }

  if (previa) {
    mostrarTema(raiz.getAttribute('data-tema') || 'normal', false);
    previaBotao.addEventListener('click', function () { abrirPrevia(previaOpcoes.hidden); });
    previaOpcoes.addEventListener('click', function (e) {
      var botao = e.target.closest('[data-tema-botao]');
      if (!botao) return;
      mostrarTema(botao.getAttribute('data-tema-botao'), true);
      abrirPrevia(false);
      previaBotao.focus();
    });
    document.addEventListener('click', function (e) {
      if (!previaOpcoes.hidden && !previa.contains(e.target)) abrirPrevia(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !previaOpcoes.hidden) { abrirPrevia(false); previaBotao.focus(); }
    });
  }

  // Ano que vai chegar (aparece na versão de Ano Novo), pelo calendário de São Paulo
  var anoQueVem = new Date().getFullYear() + 1;
  try {
    anoQueVem = parseInt(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', year: 'numeric' }).format(new Date()), 10) + 1;
  } catch (e) { /* usa o relógio do aparelho */ }
  $$('[data-ano]').forEach(function (el) { el.textContent = anoQueVem; });

  /* ------------------------------------------------------------------
     2. Aberto ou fechado agora (horário de Brasília)
     Seg a sex 9h–21h · sáb 9h–19h · dom fechado
  ------------------------------------------------------------------ */
  var HORARIO = { 1: [9, 21], 2: [9, 21], 3: [9, 21], 4: [9, 21], 5: [9, 21], 6: [9, 19] };
  var DIAS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function agoraEmSaoPaulo() {
    var d = new Date(), dia = d.getDay(), hora = d.getHours(), minuto = d.getMinutes();
    try {
      new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
      }).formatToParts(d).forEach(function (p) {
        if (p.type === 'weekday') dia = DIAS[p.value];
        if (p.type === 'hour') hora = parseInt(p.value, 10) % 24;
        if (p.type === 'minute') minuto = parseInt(p.value, 10);
      });
    } catch (e) { /* usa o relógio do aparelho */ }
    return { dia: dia, hora: hora + minuto / 60 };
  }

  function situacao() {
    var a = agoraEmSaoPaulo();
    var hoje = HORARIO[a.dia];
    if (hoje && a.hora >= hoje[0] && a.hora < hoje[1]) {
      return { aberto: true, dia: a.dia, curto: 'Aberto', longo: 'Aberto agora · fecha às ' + hoje[1] + 'h' };
    }
    var quando;
    if (hoje && a.hora < hoje[0]) {
      quando = 'abre hoje às ' + hoje[0] + 'h';
    } else {
      var amanha = (a.dia + 1) % 7;
      quando = HORARIO[amanha] ? 'abre amanhã às ' + HORARIO[amanha][0] + 'h' : 'abre segunda às 9h';
    }
    return { aberto: false, dia: a.dia, curto: 'Fechado', longo: 'Fechado agora · ' + quando };
  }

  function atualizarHorario() {
    var s = situacao();
    var estado = s.aberto ? 'aberto' : 'fechado';
    var chip = $('[data-status]');
    if (chip) {
      chip.setAttribute('data-estado', estado);
      $('[data-status-texto]', chip).textContent = s.curto;
      $('[data-status-extra]', chip).textContent = ' agora';
      chip.setAttribute('aria-label', s.longo + '. Ver horários');
    }
    var bloco = $('[data-aberto]');
    if (bloco) {
      bloco.hidden = false;
      bloco.setAttribute('data-estado', estado);
      $('[data-aberto-texto]', bloco).textContent = s.longo;
    }
    $$('.horarios tr[data-dias]').forEach(function (linha) {
      var dias = linha.getAttribute('data-dias').split(',');
      linha.classList.toggle('hoje', dias.indexOf(String(s.dia)) > -1);
    });
  }
  atualizarHorario();
  setInterval(atualizarHorario, 60000);

  /* ------------------------------------------------------------------
     3. Animações suaves ao rolar
  ------------------------------------------------------------------ */
  var animados = $$('[data-anima]');
  if (animados.length && 'IntersectionObserver' in window && !poucoMovimento) {
    var alturaTela = window.innerHeight || raiz.clientHeight;
    animados.forEach(function (el) {
      // o que já está na tela ao abrir não deve "sumir e voltar"
      if (el.getBoundingClientRect().top < alturaTela * 0.92) el.classList.add('visivel');
    });
    raiz.classList.add('anima-ok');
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('visivel');
          observador.unobserve(entrada.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    animados.forEach(function (el) { if (!el.classList.contains('visivel')) observador.observe(el); });
  }

  /* ------------------------------------------------------------------
     4. Antes e depois (arrastar com o dedo ou o mouse; setas no teclado)
  ------------------------------------------------------------------ */
  $$('[data-comparador]').forEach(function (caixa) {
    var pega = $('.comparador__pega', caixa);
    var posicao = 50, arrastando = false, jaMexeu = false;

    function definir(p) {
      posicao = limitar(p, 0, 100);
      caixa.style.setProperty('--pos', posicao + '%');
      if (pega) {
        var n = Math.round(posicao);
        pega.setAttribute('aria-valuenow', n);
        pega.setAttribute('aria-valuetext', n + '% antes, ' + (100 - n) + '% depois');
      }
    }
    function pelaPosicaoDoDedo(e) {
      var r = caixa.getBoundingClientRect();
      definir(((e.clientX - r.left) / r.width) * 100);
    }

    caixa.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      arrastando = true; jaMexeu = true;
      try { caixa.setPointerCapture(e.pointerId); } catch (err) {}
      pelaPosicaoDoDedo(e);
    });
    caixa.addEventListener('pointermove', function (e) {
      if (arrastando) pelaPosicaoDoDedo(e);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (tipo) {
      caixa.addEventListener(tipo, function () { arrastando = false; });
    });

    if (pega) {
      pega.addEventListener('keydown', function (e) {
        var passo = e.shiftKey ? 10 : 4;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') definir(posicao - passo);
        else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') definir(posicao + passo);
        else if (e.key === 'Home') definir(0);
        else if (e.key === 'End') definir(100);
        else return;
        jaMexeu = true;
        e.preventDefault();
      });
    }

    // Um "vai e volta" na primeira vez que aparece, para mostrar que dá para arrastar
    if ('IntersectionObserver' in window && !poucoMovimento) {
      var olho = new IntersectionObserver(function (entradas) {
        if (!entradas[0].isIntersecting) return;
        olho.disconnect();
        var inicio = null, duracao = 1500;
        function quadro(t) {
          if (jaMexeu) return;
          if (inicio === null) inicio = t;
          var k = Math.min(1, (t - inicio) / duracao);
          definir(50 + Math.sin(k * Math.PI * 2) * 16 * (1 - k * 0.35));
          if (k < 1) requestAnimationFrame(quadro); else definir(50);
        }
        setTimeout(function () { requestAnimationFrame(quadro); }, 450);
      }, { threshold: 0.6 });
      olho.observe(caixa);
    }
  });

  /* ------------------------------------------------------------------
     5. Carrosséis (estrutura e depoimentos): dedo, setas e pontinhos
  ------------------------------------------------------------------ */
  $$('[data-carrossel]').forEach(function (carrossel) {
    var trilho = $('[data-trilho]', carrossel);
    var itens = $$(':scope > li', trilho);
    var pontos = $('[data-pontos]', carrossel);
    var anterior = $('[data-anterior]', carrossel);
    var proximo = $('[data-proximo]', carrossel);
    if (!trilho || !itens.length) return;

    var marcas = itens.map(function () {
      var s = document.createElement('span');
      if (pontos) pontos.appendChild(s);
      return s;
    });

    function passo() {
      return itens.length > 1 ? itens[1].offsetLeft - itens[0].offsetLeft : trilho.clientWidth;
    }
    function fim() { return trilho.scrollWidth - trilho.clientWidth; }
    function indice() {
      if (trilho.scrollLeft >= fim() - 4) return itens.length - 1;
      return limitar(Math.round(trilho.scrollLeft / passo()), 0, itens.length - 1);
    }
    function pintar() {
      var i = indice();
      marcas.forEach(function (m, n) { m.classList.toggle('ativo', n === i); });
      if (anterior) anterior.disabled = trilho.scrollLeft <= 4;
      if (proximo) proximo.disabled = trilho.scrollLeft >= fim() - 4;
    }
    function ir(direcao) {
      trilho.scrollBy({ left: direcao * passo(), behavior: poucoMovimento ? 'auto' : 'smooth' });
    }

    var espera = null;
    trilho.addEventListener('scroll', function () {
      if (espera) return;
      espera = requestAnimationFrame(function () { espera = null; pintar(); });
    }, { passive: true });
    window.addEventListener('resize', pintar);
    if (anterior) anterior.addEventListener('click', function () { ir(-1); });
    if (proximo) proximo.addEventListener('click', function () { ir(1); });
    trilho.addEventListener('keydown', function (e) {
      if (e.target !== trilho) return;
      if (e.key === 'ArrowRight') { ir(1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { ir(-1); e.preventDefault(); }
    });
    pintar();
  });

  /* ------------------------------------------------------------------
     6. Foto ampliada (lightbox) para a estrutura e para os pets
  ------------------------------------------------------------------ */
  var janela = $('#ampliada');
  if (janela && typeof janela.showModal === 'function') {
    var imagem = $('[data-imagem]', janela);
    var fonte = $('[data-fonte]', janela);
    var legenda = $('[data-legenda]', janela);
    var contador = $('[data-contador]', janela);
    var grupo = [], atual = 0, quemAbriu = null;

    function mostrar(i) {
      atual = (i + grupo.length) % grupo.length;
      var link = grupo[atual];
      var miniatura = $('img', link);
      fonte.setAttribute('srcset', link.getAttribute('data-webp') || '');
      imagem.setAttribute('width', link.getAttribute('data-w') || '');
      imagem.setAttribute('height', link.getAttribute('data-h') || '');
      imagem.alt = miniatura ? miniatura.alt : '';
      imagem.src = link.getAttribute('href');
      legenda.textContent = link.getAttribute('data-legenda') || '';
      contador.textContent = (atual + 1) + ' de ' + grupo.length;
      // adianta a próxima foto
      var seguinte = grupo[(atual + 1) % grupo.length];
      if (seguinte && seguinte !== link) { new Image().src = seguinte.getAttribute('data-webp') || seguinte.getAttribute('href'); }
    }

    $$('a[data-lb]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var nome = link.getAttribute('data-lb');
        grupo = $$('a[data-lb="' + nome + '"]');
        quemAbriu = link;
        mostrar(grupo.indexOf(link));
        janela.showModal();
      });
    });

    $('[data-fechar]', janela).addEventListener('click', function () { janela.close(); });
    $('[data-ant]', janela).addEventListener('click', function () { mostrar(atual - 1); });
    $('[data-prox]', janela).addEventListener('click', function () { mostrar(atual + 1); });
    var deslizou = false;
    janela.addEventListener('click', function (e) {
      // toque fora da foto fecha (menos quando o gesto foi um deslize)
      if (deslizou) { deslizou = false; return; }
      if (e.target === janela || e.target.classList.contains('ampliada__figura')) janela.close();
    });
    janela.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') mostrar(atual + 1);
      if (e.key === 'ArrowLeft') mostrar(atual - 1);
    });
    janela.addEventListener('close', function () {
      imagem.removeAttribute('src');
      fonte.removeAttribute('srcset');
      if (quemAbriu) quemAbriu.focus({ preventScroll: true });
    });

    // deslizar o dedo para os lados troca a foto
    var toqueX = null, toqueY = null;
    janela.addEventListener('pointerdown', function (e) { toqueX = e.clientX; toqueY = e.clientY; });
    janela.addEventListener('pointerup', function (e) {
      if (toqueX === null) return;
      var dx = e.clientX - toqueX, dy = e.clientY - toqueY;
      toqueX = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        deslizou = true;
        setTimeout(function () { deslizou = false; }, 80);
        mostrar(atual + (dx < 0 ? 1 : -1));
      }
    });
    janela.addEventListener('pointercancel', function () { toqueX = null; });
  }
})();
