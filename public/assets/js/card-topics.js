const cards = [...document.querySelectorAll('.post-card:not(.is-mini)')];

function placeTopics() {
  // Let flexbox try the whole group next to the date before moving wrapped groups below.
  for (const card of cards) {
    const topics = card.querySelector('.card-footer .topics');
    if (topics) card.querySelector('.card-meta').append(topics);
  }
  const wrapped = cards.filter((card) => {
    const date = card.querySelector('.date-mark').getBoundingClientRect();
    const topics = card.querySelector('.topics').getBoundingClientRect();
    return topics.top >= date.bottom;
  });
  for (const card of wrapped) {
    card.querySelector('.card-footer').append(card.querySelector('.topics'));
  }
}

placeTopics();
document.fonts.ready.then(placeTopics);
window.addEventListener('resize', placeTopics);
