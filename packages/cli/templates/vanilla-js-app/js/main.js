/**
 * Navigator Menu - Main Application
 */

// Escape text before it is placed in innerHTML (card data may come from an API later).
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
}

const cards = [
  {
    title: 'Getting Started',
    description: 'Learn the basics of Navigator'
  },
  {
    title: 'Documentation',
    description: 'Explore the full API reference'
  },
  {
    title: 'Examples',
    description: 'Browse sample applications'
  },
  {
    title: 'Community',
    description: 'Join the Navigator community'
  }
];

function init() {
  const container = document.getElementById('cardsContainer');
  
  cards.forEach(card => {
    const cardElement = document.createElement('div');
    cardElement.className = 'card';
    // slopless-disable-next-line VBC-070 -- title and description are escaped
    cardElement.innerHTML = `
      <h3>${escapeHtml(card.title)}</h3>
      <p>${escapeHtml(card.description)}</p>
    `;
    
    cardElement.addEventListener('click', () => {
      // console.log('Card clicked:', card.title);
    });
    
    container.appendChild(cardElement);
  });
  
  // console.log('Navigator app initialized!');
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
