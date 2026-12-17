/* 홈: 첫 화면 단면 · 공법 찾기 탭 · 최신 언론보도 */
window.initPage = function () {
  initHero();

  var tabs = $('#finderTabs'), panel = $('#finderPanel');
  // 휴대폰 한 줄 5칸용 짧은 이름: '옥상 · 지붕' → 옥상/지붕, '지하주차장' → 지하/주차장, '수조 · 특수 시설' → 수조/특수시설
  // 영어는 이름이 길어 칸 폭에 맞게 줄을 나눔 (두세 줄)
  var EN_SHORT = { roof: 'Rooftops<br>&amp; Roofs', wall: 'Exterior<br>Walls', penter: 'Under-<br>ground<br>Parking', road: 'Roads &amp;<br>Walkways', poly: 'Tanks &amp;<br>Special<br>Facilities' };
  function shortWhere(w, id) {
    if (window.LANG === 'en' && EN_SHORT[id]) return EN_SHORT[id];
    var p = w.split(' · ');
    if (p.length === 1 && w.length >= 4) p = [w.slice(0, 2), w.slice(2)];
    return p.map(function (x) { return esc(x.replace(/\s+/g, '')); }).join('<br>');
  }
  tabs.innerHTML = TECH.map(function (t, i) {
    return '<button role="tab" id="ft-' + t.id + '" aria-controls="finderPanel" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-id="' + t.id + '" style="--c:' + t.color + '">' +
      '<span class="no">0' + (i + 1) + '</span><span><b>' + t.where + '</b><b class="ft-m" aria-hidden="true">' + shortWhere(t.where, t.id) + '</b><span>' + t.name + ' · ' + t.area + '</span></span><i class="sw" aria-hidden="true"></i></button>';
  }).join('');

  function show(id, focus) {
    var t = techById(id);
    $$('[role=tab]', tabs).forEach(function (b) {
      var on = b.getAttribute('data-id') === id;
      b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    panel.setAttribute('aria-labelledby', 'ft-' + id);
    panel.innerHTML =
      '<div class="fp-top"><img src="' + t.card + '" alt="' + t.name + ' 시공 모습">' +
      '<div class="fp-body"><span class="tag">' + t.where + ' 문제라면</span>' +
      '<h3>' + t.name + '<small>' + t.en + ' · ' + t.area + '</small></h3>' +
      (t.intro && t.intro[0] === t.lead ? '' : '<p>' + esc(t.lead) + '</p>') +
      '<ul class="checks">' + (t.intro ? '<li><b>' + esc(t.intro[0]) + '</b><span>' + esc(t.intro[1]) + '</span></li>' : '') + '</ul>' +                                                  // 첫 번째 체크 항목(원래 사이트 글)만 보여 줌
      '<div class="btns"><a class="btn btn-ink btn-sm" href="tech.html?id=' + t.id + '#why">' + t.name + ' 자세히 <span class="arr">→</span></a>' +
      '<a class="btn btn-line btn-sm" href="tech.html?id=' + t.id + '#process">시공 과정 사진</a></div></div></div>';
  }
  tabs.addEventListener('click', function (e) { var b = e.target.closest('[role=tab]'); if (b) show(b.getAttribute('data-id')); });
  tabs.addEventListener('keydown', function (e) {
    var list = $$('[role=tab]', tabs), i = list.indexOf(document.activeElement);
    if (i < 0) return;
    var n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (n) { e.preventDefault(); show(list[(i + n + list.length) % list.length].getAttribute('data-id'), true); }
  });
  show('roof');

  certRoll($('#certRoll'));   // 공법 찾기 아래: 특허증이 흐르는 띠 (common.js)

  $('#homeNews').innerHTML = NEWS.slice(0, 3).map(function (n) { return newsCard(n); }).join('');
};


/* 첫 화면 슬라이드: 옆으로 넘기기(화살표 · 눈금 · 마우스 끌기 · 휴대폰 스와이프 · 좌우 키), 천천히 자동으로 넘어감 */
function initHero() {
  var vp = $('.hero-viewport'), track = $('.hero-track'), slides = $$('.hero-card', track), ticks = $$('.hero-ticks button');
  if (!vp || !slides.length) return;
  var n = slides.length, i = 0, timer = null, startX = 0, startY = 0, dx = 0, drag = false, moved = false, hover = false;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 휴대폰: 아래 오른쪽 '1 / 4' 번호 + 지금 화면 막대가 차오르면(7초) 다음 화면으로. 손가락을 대고 있는 동안은 멈춤
  var PH = window.matchMedia('(max-width: 760px)'), heroSec = vp.closest('.hero');
  var count = document.createElement('div'); count.className = 'hero-count'; count.setAttribute('aria-hidden', 'true');
  count.innerHTML = '<b>1</b> / ' + n; vp.appendChild(count);
  var tickBox = $('.hero-ticks');
  // PC 1번 배너: 칩 · 버튼이 오른쪽 사진(배경 그림 가로 42.5% 지점부터)에 닿지 않게 폭 제한,
  // '무료 진단 신청하기' 오른쪽 끝을 위 '1차 서비스 무료' 칩 오른쪽 끝에 맞춤 (그러면 사진에 닿을 때는 맞추지 않음)
  var ev50 = $('.hero-50'), evBtn = $('.hero-50 .btn-ev'), evPlay = $('.hero-50 .btn-play'), evChip = $$('.hero-50 .ev-chips li')[1], PCW = window.matchMedia('(min-width: 761px)');
  function fitEv() {
    if (!ev50 || !evBtn || !evChip) return;
    evBtn.style.width = ''; ev50.style.removeProperty('--ev-max');
    if (!PCW.matches) return;
    var K = ev50.currentCSSZoom || 1, cr0 = ev50.getBoundingClientRect(); if (!cr0.width) return;   // K: 좁힌 PC 창에서 화면 전체를 줄인 배율 → 잰 값을 나눠 되돌림
    var cr = { left: cr0.left / K, width: cr0.width / K, height: cr0.height / K };
    var IW = 2560, IH = 1600, sc = Math.max(cr.width / IW, cr.height / IH);   // background-size: cover, 가로 가운데
    var photo = cr.width / 2 - (0.5 - 0.425) * IW * sc;   // 카드 왼쪽에서 사진 시작까지
    var left = evChip.parentNode.getBoundingClientRect().left / K - cr.left, max = Math.max(240, Math.round(photo - left - 18));
    ev50.style.setProperty('--ev-max', max + 'px');
    // 재생 버튼: 배경 그림 속 썸네일(그림 가로 1086 ~ 2416, 세로 552 ~ 1118 / 2560 × 1600) 왼쪽 아래 모서리 좌표
    var ox = (cr.width - IW * sc) / 2, oy = (cr.height - IH * sc) * 0.52;
    ev50.style.setProperty('--thumb-l', Math.round(ox + 1086 * sc) + 'px');
    ev50.style.setProperty('--thumb-b', Math.round(cr.height - (oy + 1118 * sc)) + 'px');
    ev50.style.setProperty('--thumb-h', Math.round((1118 - 552) * sc) + 'px');
    if (!evBtn.offsetWidth) return;   // PC는 버튼 없음
    var w = (evChip.getBoundingClientRect().right - evBtn.getBoundingClientRect().left) / K;
    if (w > evBtn.offsetWidth && w + 10 + evPlay.offsetWidth <= max) evBtn.style.width = Math.round(w) + 'px';
  }
  // PC 메인 배너 배율(--hs): 1440 × 900 화면을 1로 두고, 폭 · 높이 비율 중 작은 값. 0.85 ~ 1.2배 (1920 × 1080 에서 멈춤)
  // 배너 안 글씨 · 간격 · 버튼, 아래 바로가기 상자가 모두 이 배율 하나로 함께 커지고 줄어듦 (css 'PC 메인 배율')
  function setScale() {
    var z = parseFloat(document.documentElement.style.getPropertyValue('--z')) || 1;   // 좁힌 PC 창(화면 전체를 z배로 줄임)에서는 줄이기 전 크기로 계산
    var s = Math.min(window.innerWidth / z / 1440, window.innerHeight / z / 900);
    document.documentElement.style.setProperty('--hs', Math.max(.85, Math.min(1.2, s)).toFixed(4));
    // --hr: 간격 · 바로가기 상자용 배율(최소 0.6). 글씨는 0.85배 아래로 안 줄지만, 낮은 화면에서는 간격을 더 줄여 첫 화면에 맞춤
    document.documentElement.style.setProperty('--hr', Math.max(.6, Math.min(1.2, s)).toFixed(4));
  }
  setScale(); window.addEventListener('resize', setScale);
  fitEv(); window.addEventListener('resize', fitEv); window.addEventListener('load', fitEv);
  // PC: 1번 배너 제목 두 줄(2027 / 에어레카 프로젝트 50)을 2 ~ 4번 배너 제목 두 줄과 같은 높이에 (글 묶음을 위아래로 옮김, 2027은 제목 위에 붙어 함께 이동)
  function alignS1() {
    var c1 = document.querySelector('.hero-50'), other = document.querySelector('.hero-card:not(.hero-50)');
    if (!c1 || !other) return;
    var copy = c1.querySelector('.hero-copy');
    copy.style.setProperty('--s1-shift', '0px'); copy.style.setProperty('--s1-line', '0px');
    if (!window.matchMedia('(min-width: 761px)').matches) return;
    var first = c1.querySelector('.ev-year') || c1.querySelector('.hero-words'); // 2027이 제목 첫 줄
    var ch = c1.querySelector('.ev-chips'), st = other.querySelector('.hero-stats');
    var top = function (el, card) { return (el.getBoundingClientRect().top - card.getBoundingClientRect().top) / (card.currentCSSZoom || 1); };
    var shift = 0, line = 0;
    // 숫자 줄 간격을 먼저 맞추면 글 묶음 높이가 바뀌므로 두 번 반복해 제목 · 숫자 줄을 모두 맞춤
    for (var k = 0; k < 2; k++) {
      if (ch && st) { line += Math.round(top(st, other) - top(ch, c1)); copy.style.setProperty('--s1-line', line + 'px'); }
      shift += Math.round(top(other.querySelector('.hero-words'), other) - top(first, c1)); copy.style.setProperty('--s1-shift', shift + 'px');
    }
  }
  alignS1(); window.addEventListener('resize', alignS1); window.addEventListener('load', alignS1);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignS1);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitEv);
  new MutationObserver(fitEv).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });   // 영어로 바꾸면 칩 길이가 바뀜
  // 휴대폰 · PC: 지금 막대가 다 차면(7초) 다음 화면. 태블릿은 예전처럼 7초 타이머
  var FILL = window.matchMedia('(max-width: 760px), (min-width: 761px)');
  if (tickBox) tickBox.addEventListener('animationend', function (e) { if (e.animationName === 'heroFill' && FILL.matches && !reduce) go(i + 1); });
  function hold(on) { vp.classList.toggle('hold', on); }
  vp.addEventListener('touchstart', function () { hold(true); }, { passive: true });
  vp.addEventListener('touchend', function () { hold(false); });
  vp.addEventListener('touchcancel', function () { hold(false); });

  function go(k) {
    i = (k + n) % n;
    track.style.transition = ''; track.style.transform = 'translateX(' + (-i * 100) + '%)';
    ticks.forEach(function (b, j) { b.classList.remove('on'); b.setAttribute('aria-selected', j === i); });
    if (ticks[i]) { void ticks[i].offsetWidth; ticks[i].classList.add('on'); }   // 막대 차오름을 처음부터 다시
    count.firstChild.textContent = i + 1;
    slides.forEach(function (s, j) { s.classList.toggle('active', j === i); if ('inert' in s) s.inert = j !== i; });
    if (heroSec) heroSec.classList.toggle('hero-wide', slides[i].classList.contains('hero-1'));   // 휴대폰: 2번 배너일 때만 화면 끝까지 꽉 채움
  }
  function play() { stop(); if (!reduce) timer = setInterval(function () { if (!hover && !drag && !document.hidden && !FILL.matches) go(i + 1); }, 7000); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function user(k) { go(k); play(); }

  ticks.forEach(function (b, j) { b.addEventListener('click', function () { user(j); }); });
  vp.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { e.preventDefault(); user(i - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); user(i + 1); } });
  // 아무 곳에도 초점이 없을 때(본문)도: 첫 화면 슬라이드가 화면의 절반 이상을 차지하면 ← → 로 넘김 (입력칸 · 크게 보기 창에서는 그대로)
  document.addEventListener('keydown', function (e) {
    if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
    if (e.target !== document.body && e.target !== document.documentElement) return;
    if (document.querySelector('.modal.open')) return;
    var r = vp.getBoundingClientRect(), vis = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    if (vis < innerHeight * 0.5 && vis < r.height * 0.5) return;
    e.preventDefault(); user(i + (e.key === 'ArrowRight' ? 1 : -1));
  });
  vp.addEventListener('mouseenter', function () { hover = true; hold(true); });   // PC: 마우스를 올려 두면 막대 차오름도 멈춤
  vp.addEventListener('mouseleave', function () { hover = false; hold(false); });

  // 끌어서 넘기기 (마우스 · 터치 · 펜). 세로 스크롤은 그대로 두고 가로로 끌 때만 반응
  vp.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button, a, .facts')) return;
    drag = true; moved = false; startX = e.clientX; startY = e.clientY; dx = 0;
  });
  vp.addEventListener('pointermove', function (e) {
    if (!drag) return;
    dx = e.clientX - startX;
    if (!moved) { if (Math.abs(dx) < 8) return; if (Math.abs(e.clientY - startY) > Math.abs(dx)) { drag = false; return; } moved = true; try { vp.setPointerCapture(e.pointerId); } catch (x) {} }
    track.style.transition = 'none';
    var edge = (i === 0 && dx > 0) || (i === n - 1 && dx < 0) ? 0.35 : 1;      // 끝에서는 덜 끌리게
    track.style.transform = 'translateX(calc(' + (-i * 100) + '% + ' + (dx * edge) + 'px))';
  });
  function end() {
    if (!drag) return; drag = false;
    if (moved && Math.abs(dx) > Math.min(90, vp.clientWidth * 0.12)) user(dx < 0 ? i + 1 : i - 1); else go(i);
    moved = false;
  }
  vp.addEventListener('pointerup', end); vp.addEventListener('pointercancel', end);
  vp.addEventListener('dragstart', function (e) { e.preventDefault(); });

  // 휴대폰: 제목 시작 높이를 네 장 모두 같게. 가장 긴 배너가 딱 들어가는 높이(꼬리표 아래 58px 보다 위로는 안 올라감)를 재서 --ht 로
  function fit() {
    if (!PH.matches) { vp.style.removeProperty('--ht'); return; }
    var wide = heroSec && heroSec.classList.contains('hero-wide');
    if (wide) heroSec.classList.remove('hero-wide');   // 좁은 폭 기준으로 재야 다른 배너가 넘치지 않음
    vp.classList.add('measure');
    var free = Infinity;
    slides.forEach(function (s) { var c = s.querySelector('.hero-copy'), f = c && c.firstElementChild; if (f) free = Math.min(free, f.offsetTop); });
    vp.classList.remove('measure');
    if (wide) heroSec.classList.add('hero-wide');
    if (free !== Infinity) vp.style.setProperty('--ht', Math.max(58, Math.floor(free)) + 'px');
  }
  var fitRaf = 0;
  function fitSoon() { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(fit); }
  fit();
  window.addEventListener('resize', fitSoon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSoon);
  if (window.MutationObserver) new MutationObserver(fitSoon).observe(track, { subtree: true, childList: true, characterData: true });   // 영어로 바뀔 때

  go(0); play();
}


/* 홈 회사소개 (PC): 사진 위는 굵은 제목 줄, 아래는 '회사소개 자세히' 버튼 아래 끝에 맞춤 — 작은 제목('회사소개')만 사진 밖 */
(function () {
  var box = document.querySelector('.about-intro');
  if (!box) return;
  var photo = box.querySelector('.about-photo'), text = box.querySelector(':scope > div:not(.about-photo)');
  var h2 = text && text.querySelector('.h2'), last = text && text.querySelector('.btn');
  if (!photo || !h2 || !last) return;
  function pageTop(el) { var y = 0; while (el) { y += el.offsetTop * (el.currentCSSZoom || 1); el = el.offsetParent; } return y; }   // 나타나기 움직임(transform)에 영향받지 않는 위치
  function fit() {
    photo.style.marginTop = ''; photo.style.marginBottom = '';
    if (window.innerWidth <= 760) return;
    var t0 = pageTop(text);
    photo.style.marginTop = Math.max(0, pageTop(h2) - t0) + 'px';
    photo.style.marginBottom = Math.max(0, (t0 + text.offsetHeight) - (pageTop(last) + last.offsetHeight)) + 'px';
  }
  fit();
  window.addEventListener('resize', fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(text);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  if (window.MutationObserver) { var raf = 0; new MutationObserver(function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); }).observe(text, { subtree: true, childList: true, characterData: true }); }
})();
