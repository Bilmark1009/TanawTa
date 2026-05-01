import { createCard, createSkeletonCards } from './card.js';

export function createContentRow(title, items, viewAllHash) {
  const section = document.createElement('section');
  section.className = 'section';

  const linkHtml = viewAllHash
    ? `<a href="${viewAllHash}" class="section-link">View All <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg></a>`
    : '';

  section.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">${title}</h2>
      ${linkHtml}
    </div>
    <div class="content-row">
      <button class="scroll-btn left" aria-label="Scroll left">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>
      </button>
      <div class="content-row-scroll"></div>
      <button class="scroll-btn right" aria-label="Scroll right">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
      </button>
    </div>
  `;

  const scrollContainer = section.querySelector('.content-row-scroll');

  if (!items) {
    scrollContainer.appendChild(createSkeletonCards(8));
  } else {
    items.forEach(item => scrollContainer.appendChild(createCard(item)));
  }

  // Scroll buttons
  const leftBtn = section.querySelector('.scroll-btn.left');
  const rightBtn = section.querySelector('.scroll-btn.right');
  const scrollAmount = 600;

  leftBtn.addEventListener('click', () => {
    scrollContainer.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
  });
  rightBtn.addEventListener('click', () => {
    scrollContainer.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  });

  return section;
}

export function updateRowContent(section, items) {
  const scrollContainer = section.querySelector('.content-row-scroll');
  scrollContainer.innerHTML = '';
  items.forEach(item => scrollContainer.appendChild(createCard(item)));
}
