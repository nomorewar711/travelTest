'use strict';

const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const dialog = document.querySelector('#booking-dialog');
const service = document.querySelector('#service');
const date = document.querySelector('#date');
const summary = document.querySelector('#selection-summary');

function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', '메뉴 열기');
  navigation.classList.remove('is-open');
}

menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(expanded));
  menuToggle.setAttribute('aria-label', expanded ? '메뉴 닫기' : '메뉴 열기');
  navigation.classList.toggle('is-open', expanded);
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
    closeMenu();
    menuToggle.focus();
  }
});
window.matchMedia('(max-width: 700px)').addEventListener('change', closeMenu);

// 한국 시간의 오늘을 사용한다. 실제 예약 정책은 추후 서버에서 검증한다.
date.min = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
document.querySelector('#year').textContent = new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Seoul' }).format(new Date());

function openBooking() {
  closeMenu();
  const selected = [];
  if (service.value) selected.push(service.options[service.selectedIndex].textContent);
  if (date.value) selected.push(date.value.replaceAll('-', '.'));
  summary.textContent = selected.length ? `선택한 내용: ${selected.join(' · ')}` : '원하는 서비스와 날짜를 선택하며 미리 둘러보세요.';
  dialog.showModal();
}
document.querySelectorAll('[data-open-booking]').forEach(button => button.addEventListener('click', openBooking));
document.querySelectorAll('[data-service]').forEach(button => button.addEventListener('click', () => {
  service.value = button.dataset.service;
  openBooking();
}));
document.querySelector('#quick-form').addEventListener('submit', event => {
  event.preventDefault();
  openBooking();
});
document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
document.querySelector('#confirm-dialog').addEventListener('click', () => dialog.close());

const accountDialog = document.querySelector('#account-dialog');
document.querySelectorAll('[data-account]').forEach(button => {
  button.addEventListener('click', () => {
    closeMenu();
    document.querySelector('#account-title').textContent = `${button.dataset.account} 기능을 준비하고 있어요`;
    accountDialog.showModal();
  });
});
document.querySelector('#close-account').addEventListener('click', () => accountDialog.close());
document.querySelector('#confirm-account').addEventListener('click', () => accountDialog.close());

const backToTop = document.querySelector('#back-to-top');
function updateBackToTop() {
  backToTop.hidden = window.scrollY <= 0;
}
window.addEventListener('scroll', updateBackToTop, { passive: true });
updateBackToTop();
backToTop.addEventListener('click', () => {
  // 부드러운 스크롤 설정과 관계없이 즉시 맨 위로 이동한다.
  window.scrollTo({ top: 0, behavior: 'instant' });
  document.querySelector('.brand').focus({ preventScroll: true });
});
