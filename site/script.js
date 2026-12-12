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
