/* 사진 보호: 이미지·3D 캔버스의 끌기·우클릭 저장·길게 눌러 저장을 막는다.
   shortcut: 막는 시늉일 뿐(개발자 도구·화면 캡처는 못 막음). 글자 복사는 그대로 둔다 */
(() => {
  const s = document.createElement('style');
  s.textContent = 'img,svg image,canvas{-webkit-user-drag:none;user-drag:none;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none}';
  document.head.appendChild(s);
  const isMedia = (t) => t instanceof Element && !!t.closest('img,picture,canvas,svg image');
  // 끌기는 전부 막는다: 이미지를 감싼 링크를 끌면 대상이 <a> 라서 이미지만 골라 막으면 샌다(석판 넣기는 pointer 이벤트라 영향 없음)
  document.addEventListener('dragstart', (e) => e.preventDefault(), true);
  document.addEventListener('contextmenu', (e) => { if (isMedia(e.target)) e.preventDefault(); }, true);
})();
