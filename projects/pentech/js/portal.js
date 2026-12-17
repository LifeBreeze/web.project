/* 포털형 메인 시안 (portal-layout 브랜치): 큰 배너 넘김 + 펜테크 소식 3개 */
(function () {
  var box = document.getElementById('ptlBanner');
  if (box) {
    var slides = [].slice.call(box.querySelectorAll('.ptl-slide')), dots = [].slice.call(box.querySelectorAll('.ptl-dots button'));
    var i = 0;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    // 지금 배너 칸이 7초 동안 차오르면(css 애니메이션 끝) 다음 배너로. 같은 칸을 다시 누르면 처음부터 다시 차오름
    var go = function (k) {
      i = (k + slides.length) % slides.length;
      slides.forEach(function (s, j) { s.classList.toggle('on', j === i); if ('inert' in s) s.inert = j !== i; });
      dots.forEach(function (d, j) { d.classList.remove('on'); d.setAttribute('aria-selected', j === i); });
      void box.offsetWidth;
      dots[i].classList.add('on');
      place();
    };
    // 지금 배너 막대를 그 배너 링크 길이만큼 늘리고, 링크를 그 막대 바로 위로 (앞 막대 수만큼 오른쪽으로)
    function place() {
      var step = 28 + 8;                                   // 쉬는 막대 28px + 사이 8px
      dots.forEach(function (d) { d.style.width = ''; });
      var more = slides[i].querySelector('.ptl-more');
      if (!more) return;
      dots[i].style.width = more.offsetWidth + 'px';
      slides.forEach(function (s, j) { var m = s.querySelector('.ptl-more'); if (m) m.style.marginLeft = j * step + 'px'; });
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    dots.forEach(function (d, j) {
      d.addEventListener('click', function () { go(j); });
      d.addEventListener('animationend', function (e) { if (e.animationName === 'ptlFill' && !reduce && j === i) go(i + 1); });
    });
    // 마우스를 올려 두면 막대 멈춤 (원래 메인처럼)
    var hold = function (on) { box.classList.toggle('hold', on); };
    box.addEventListener('mouseenter', function () { hold(true); });
    box.addEventListener('mouseleave', function () { hold(false); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
    });
    go(0);
  }

  var list = document.getElementById('ptlNews');
  if (list && window.NEWS) {
    var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var kind = function (t) { return /수상|대상/.test(t) ? '수상' : /MOU|협약|업무협약/.test(t) ? '협약' : '언론'; };
    list.innerHTML = NEWS.slice(0, 3).map(function (n) {
      var m = /id=(\d+)/.exec(n[4]), href = m ? 'news-article.html?id=' + m[1] : n[4];
      return '<li><a href="' + href + '"' + (m ? '' : ' target="_blank" rel="noopener"') + '><span class="k">' + kind(n[2]) + '</span><span class="t">' + esc(n[2]) + '</span><span class="d">' + n[0] + '</span></a></li>';
    }).join('');
  }
})();

/* PC(981px 이상): 첫 화면(배너 · 상자 · 숫자 띠)이 어떤 화면 높이에서도 한 화면에 꼭 맞게 통째로 확대 · 축소
   기준은 1440 × 900 에서의 크기. 화면 높이에 맞춰 줄이거나 키우고(0.6배 이상), 가로가 좁아 더 못 키우면 남는 위아래 공간은 가운데 맞춤 (css) */
(function () {
  var sec = document.querySelector('.ptl');
  if (!sec) return;
  var wraps = [].slice.call(sec.querySelectorAll(':scope > .wrap')), PC = window.matchMedia('(min-width: 761px)');
  var raf = 0;
  function fit() {
    wraps.forEach(function (w) { w.style.zoom = ''; });
    if (!PC.matches) return;
    var first = wraps[0].getBoundingClientRect(), last = wraps[wraps.length - 1].getBoundingClientRect();
    var h = last.bottom - first.top;                       // 1배일 때 첫 화면 내용 높이
    var head = document.querySelector('.head'), headH = head ? head.offsetHeight : 68;
    var room = window.innerHeight - headH - 24 - 18;       // 머리글 아래 위 여백 24 · 아래 여백 18
    var s = Math.min(room / h, window.innerWidth / 1180);
    s = Math.max(0.6, s);
    if (Math.abs(s - 1) < 0.005) return;
    wraps.forEach(function (w) { w.style.zoom = s.toFixed(4); });
  }
  function soon() { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); }
  fit();
  window.addEventListener('resize', soon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
  window.addEventListener('load', soon);
})();

/* 로고: 이 포털형 메인 자신으로 (머리글 · 바닥글 모두). 머리글은 common.js 가 페이지를 다 읽은 뒤 만들어서 그때 고침 */
window.initPage = function () {
  var self = location.pathname.split('/').pop() || 'index.html';
  [].forEach.call(document.querySelectorAll('.head .logo, .foot .logo'), function (a) { a.setAttribute('href', self); });
};

/* 큰 배너: 빈 곳을 눌러도 지금 보이는 배너의 링크('회사소개 보기' 등)로 이동. 넘김 점 · 링크를 누른 건 그대로 */
(function () {
  var box = document.getElementById('ptlBanner');
  if (!box) return;
  box.addEventListener('click', function (e) {
    if (e.target.closest('a, button')) return;
    var link = box.querySelector('.ptl-slide.on .ptl-more');
    if (!link) return;
    if (e.ctrlKey || e.metaKey) window.open(link.href, '_blank'); else location.href = link.href;
  });
  box.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.target !== box) return;
    var link = box.querySelector('.ptl-slide.on .ptl-more');
    if (link) location.href = link.href;
  });
})();
