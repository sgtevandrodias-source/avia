// Avia: site de apresentação. Sem rastreamento, sem bibliotecas.
// Carregado no <head> sem "defer" só para marcar a classe "js" antes de pintar
// a página (evita o texto piscar). O resto espera o HTML carregar.
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', function () {
  var reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Ano no rodapé
  var ano = document.getElementById('ano');
  if (ano) ano.textContent = String(new Date().getFullYear());

  // Print que ainda não está na pasta "telas": esconde a imagem quebrada e
  // deixa aparecer o espaço provisório com o nome do arquivo.
  document.querySelectorAll('img.tela').forEach(function (img) {
    function semImagem() { img.classList.add('sem-imagem'); }
    if (img.complete && img.naturalWidth === 0) semImagem();
    img.addEventListener('error', semImagem);
    img.addEventListener('load', function () { img.classList.remove('sem-imagem'); });
  });

  // Linha embaixo do topo depois de rolar
  var topo = document.querySelector('.topo');
  function marcarTopo() { if (topo) topo.classList.toggle('rolou', window.scrollY > 8); }
  window.addEventListener('scroll', marcarTopo, { passive: true });
  marcarTopo();

  // Animação discreta ao rolar
  var itens = document.querySelectorAll('.revelar');
  if (reduzirMovimento || !('IntersectionObserver' in window)) {
    itens.forEach(function (el) { el.classList.add('visivel'); });
  } else {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visivel'); observador.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    itens.forEach(function (el) { observador.observe(el); });
  }

  // Galeria: setas para quem usa computador
  var galeria = document.querySelector('.galeria');
  function rolarGaleria(direcao) {
    if (!galeria) return;
    var item = galeria.querySelector('li');
    var passo = item ? item.getBoundingClientRect().width + 28 : 260;
    galeria.scrollBy({ left: direcao * passo, behavior: reduzirMovimento ? 'auto' : 'smooth' });
  }
  var anterior = document.querySelector('.galeria-seta.anterior');
  var proxima = document.querySelector('.galeria-seta.proxima');
  if (anterior) anterior.addEventListener('click', function () { rolarGaleria(-1); });
  if (proxima) proxima.addEventListener('click', function () { rolarGaleria(1); });
  if (galeria) {
    galeria.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); rolarGaleria(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); rolarGaleria(-1); }
    });
  }

  // Página /videos: um vídeo por vez. Até o toque no play, só a capa (nada do
  // YouTube é carregado). Ao tocar, o vídeo carrega pelo endereço do YouTube sem
  // cookies de rastreamento. Parte sem código (data-video vazio) fica escondida.
  var player = document.querySelector('.player');
  if (player) {
    var partes = Array.prototype.slice.call(document.querySelectorAll('.parte')).filter(function (b) {
      var ok = /^[A-Za-z0-9_-]{11}$/.test(b.getAttribute('data-video') || '');
      if (!ok) b.parentElement.hidden = true;
      return ok;
    });
    var mostrarCapa = function (botao) {
      partes.forEach(function (b) { b.setAttribute('aria-pressed', String(b === botao)); });
      var capa = document.createElement('img');
      capa.src = botao.getAttribute('data-capa');
      capa.alt = '';
      var play = document.createElement('button');
      play.type = 'button';
      play.className = 'player-play';
      play.setAttribute('aria-label', 'Assistir: ' + botao.textContent);
      play.addEventListener('click', function () {
        var quadro = document.createElement('iframe');
        quadro.src = 'https://www.youtube-nocookie.com/embed/' + botao.getAttribute('data-video') + '?autoplay=1&rel=0&playsinline=1';
        quadro.title = 'Como usar o Avia: ' + botao.textContent;
        quadro.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        quadro.allowFullscreen = true;
        quadro.referrerPolicy = 'strict-origin-when-cross-origin';
        player.replaceChildren(quadro);
        quadro.focus();
      });
      player.replaceChildren(capa, play);
    };
    partes.forEach(function (b) { b.addEventListener('click', function () { mostrarCapa(b); }); });
    if (partes.length) mostrarCapa(partes[0]);
  }

  // Pergunta frequente aberta por link (#pergunta-web, usado na faixa de novidades)
  function abrirPergunta() {
    var alvo = location.hash && document.getElementById(location.hash.slice(1));
    if (alvo && alvo.tagName === 'DETAILS') alvo.open = true;
  }
  window.addEventListener('hashchange', abrirPergunta);
  abrirPergunta();

  // Faixa de novidades: a lista é duplicada (cópia escondida dos leitores de tela
  // e fora do Tab) para passar sem emenda. Sem animação, vira uma linha rolável.
  var novidades = document.querySelector('.novidades');
  var listaNov = novidades && novidades.querySelector('.novidades-lista');
  if (listaNov && !reduzirMovimento) {
    Array.prototype.slice.call(listaNov.children).forEach(function (li) {
      var copia = li.cloneNode(true);
      copia.setAttribute('aria-hidden', 'true');
      copia.querySelectorAll('a').forEach(function (a) { a.tabIndex = -1; });
      listaNov.appendChild(copia);
    });
    // Velocidade constante (cerca de 60 px por segundo), seja qual for o tamanho do texto
    novidades.style.setProperty('--duracao', Math.max(20, Math.round(listaNov.scrollWidth / 2 / 60)) + 's');
    novidades.classList.add('anda');
  }

  // Celular do topo: imita a tela Hoje. Em loop: marca uma tarefa como feita,
  // digita "Ligar para a vó às 19 horas", mostra o cartão, confirma, o lembrete
  // entra na lista e depois também é feito. Só anda quando está visível.
  var vivo = document.querySelector('.vivo');
  if (vivo) {
    var hoje = new Date();
    var dataHoje = String(hoje.getDate()).padStart(2, '0') + '/' + String(hoje.getMonth() + 1).padStart(2, '0');
    vivo.querySelectorAll('.vivo-hoje').forEach(function (el) { el.textContent = dataHoje; });
    var dataCartao = vivo.querySelector('.vivo-data');
    if (dataCartao) dataCartao.textContent = dataHoje + '/' + hoje.getFullYear();

    var novo = vivo.querySelector('.vivo-novo');
    var jantar = vivo.querySelector('.vivo-jantar');
    var contagem = vivo.querySelector('.vivo-contagem');
    var barra = vivo.querySelector('.vivo-barra span');
    var campo = vivo.querySelector('.vivo-digitando');
    var cartaoVivo = vivo.querySelector('.vivo-cartao');
    var confirmar = vivo.querySelector('.vivo-confirmar');
    var fraseVivo = 'Ligar para a vó às 19 horas';
    var mostrar = function (feitos, total) {
      contagem.textContent = feitos + ' de ' + total + ' feitos hoje';
      barra.style.width = Math.round(feitos / total * 100) + '%';
    };
    var tocar = function (el, depois) {
      el.classList.add('toque');
      setTimeout(function () { el.classList.remove('toque'); if (depois) depois(); }, 260);
    };

    if (!reduzirMovimento && 'IntersectionObserver' in window) {
      var timers = [];
      var depois = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
      var visivelAgora = false;
      var rodandoVivo = false;
      var inicio = function () {
        novo.classList.add('escondido');
        novo.classList.remove('feito');
        jantar.classList.remove('feito');
        campo.textContent = '';
        cartaoVivo.classList.remove('aparece');
        mostrar(3, 5);
      };
      var cicloVivo = function () {
        rodandoVivo = true;
        inicio();
        depois(1400, function () { tocar(jantar.querySelector('.vivo-check'), function () { jantar.classList.add('feito'); mostrar(4, 5); }); });
        depois(2800, function () {
          var i = 0;
          var t = setInterval(function () {
            i++;
            campo.textContent = fraseVivo.slice(0, i);
            if (i >= fraseVivo.length) clearInterval(t);
          }, 65);
          timers.push(t);
        });
        var fimDigitar = 2800 + fraseVivo.length * 65;
        depois(fimDigitar + 400, function () { cartaoVivo.classList.add('aparece'); });
        depois(fimDigitar + 2200, function () { tocar(confirmar); });
        depois(fimDigitar + 2500, function () {
          cartaoVivo.classList.remove('aparece');
          campo.textContent = '';
          novo.classList.remove('escondido');
          mostrar(4, 6);
        });
        depois(fimDigitar + 4300, function () { tocar(novo.querySelector('.vivo-check'), function () { novo.classList.add('feito'); mostrar(5, 6); }); });
        depois(fimDigitar + 7500, function () {
          rodandoVivo = false;
          if (visivelAgora) cicloVivo();
        });
      };
      inicio();
      new IntersectionObserver(function (entradas) {
        visivelAgora = entradas[0].isIntersecting;
        if (visivelAgora && !rodandoVivo) cicloVivo();
      }, { threshold: 0.25 }).observe(vivo);
    }
  }

  // Demonstração "Fale e pronto": a frase é digitada e o cartão aparece,
  // como no app. A data é a de amanhã, no formato do app (dd/MM/aaaa).
  var amanha = new Date();
  amanha.setDate(amanha.getDate() + 1);
  var dataEl = document.querySelector('.demo-data');
  if (dataEl) {
    dataEl.textContent = String(amanha.getDate()).padStart(2, '0') + '/' +
      String(amanha.getMonth() + 1).padStart(2, '0') + '/' + amanha.getFullYear();
  }

  var digitando = document.querySelector('.demo-digitando');
  var cartao = document.querySelector('.demo-cartao');
  var frase = 'Reunião amanhã às 15 horas';
  if (digitando && cartao) {
    if (reduzirMovimento || !('IntersectionObserver' in window)) {
      digitando.textContent = frase;
      cartao.classList.add('aparece');
    } else {
      var rodando = false;
      var ciclo = function () {
        var i = 0;
        digitando.textContent = '';
        cartao.classList.remove('aparece');
        var t = setInterval(function () {
          i++;
          digitando.textContent = frase.slice(0, i);
          if (i >= frase.length) {
            clearInterval(t);
            setTimeout(function () { cartao.classList.add('aparece'); }, 400);
            setTimeout(ciclo, 6000);
          }
        }, 70);
      };
      new IntersectionObserver(function (entradas, obs) {
        if (entradas[0].isIntersecting && !rodando) { rodando = true; obs.disconnect(); ciclo(); }
      }, { threshold: 0.3 }).observe(cartao.parentElement);
    }
  }
});
