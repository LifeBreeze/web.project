/*
 * 펜테크 리디자인 프로젝트 상세 — 페이지 안의 창(iframe)으로 펜테크 사이트를 둘러본다.
 * 위쪽 버튼으로 쪽을 옮기고, '한국어' · 'English'로 언어를, '넓은 화면' · '휴대폰 크기'로 창 폭을 바꾼다.
 * 창 안에서 링크를 눌러 쪽이 바뀌면 위쪽 버튼도 따라 바뀐다.
 */
(function () {
    'use strict';

    var BASE = 'pentech/';
    var PUBLIC = 'https://lifebreeze.github.io/web.project/projects/pentech/';
    var frame = document.getElementById('site-frame');
    var view = document.getElementById('site-view');
    var address = document.getElementById('site-address');
    var addressText = document.getElementById('site-address-url');
    if (!frame || !view) return;

    var pageButtons = document.querySelectorAll('[data-page]');
    var langButtons = document.querySelectorAll('[data-lang]');
    var sizeButtons = document.querySelectorAll('[data-size]');
    var page = 'index.html';
    var lang = 'ko';

    function mark() {
        pageButtons.forEach(function (button) {
            button.setAttribute('aria-pressed', String(button.dataset.page === page));
        });
        langButtons.forEach(function (button) {
            button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
        });
        // 창 위 주소줄: 공개 주소를 보여 주고, 누르면 그 쪽을 새 창으로 연다
        var url = PUBLIC + page + '?lang=' + lang;
        if (address) address.href = url;
        if (addressText) addressText.textContent = url.replace('https://', '');
    }

    function load() {
        frame.src = BASE + page + '?lang=' + lang;   // 펜테크 사이트는 주소의 ?lang= 으로 언어를 고른다
        mark();
    }

    pageButtons.forEach(function (button) {
        button.addEventListener('click', function () { page = button.dataset.page; load(); });
    });
    langButtons.forEach(function (button) {
        button.addEventListener('click', function () { lang = button.dataset.lang; load(); });
    });

    sizeButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            sizeButtons.forEach(function (other) {
                other.setAttribute('aria-pressed', String(other === button));
            });
            view.classList.toggle('is-phone', button.dataset.size === 'phone');
        });
    });

    // 창 안에서 다른 쪽으로 옮기거나 언어를 바꾸면 버튼도 맞춘다
    // (파일로 바로 열면 브라우저가 창 안 주소를 막을 수 있어 그때는 그냥 넘어간다)
    frame.addEventListener('load', function () {
        try {
            var loc = frame.contentWindow.location;
            page = loc.pathname.slice(loc.pathname.lastIndexOf('/') + 1) || 'index.html';
            lang = frame.contentWindow.LANG === 'en' ? 'en' : 'ko';
            mark();
        } catch (error) {
            /* 창 안 주소를 읽을 수 없음 */
        }
    });
})();
