// Interface preview only: no requests, storage or public submissions.
const comments = document.querySelector('[data-comments-preview]');
if (comments) {
  const list = comments.querySelector('.comments-list');
  const form = comments.querySelector('form');
  const nickname = form.elements.nickname;
  const body = form.elements.body;
  const context = form.querySelector('.comment-reply-context');
  const submit = form.querySelector('[type="submit"]');
  const status = form.querySelector('[data-comment-status]');
  let replyingTo = null;
  let nextId = 0;
  form.querySelector('fieldset').disabled = false;

  function resetReply() {
    replyingTo = null;
    context.hidden = true;
    submit.textContent = 'Добавить комментарий';
  }

  comments.addEventListener('click', (event) => {
    const reply = event.target.closest('[data-reply]');
    if (reply) {
      replyingTo = reply.closest('.comment-item');
      if (Number(replyingTo.dataset.depth) >= 3) return resetReply();
      context.querySelector('span').textContent = `Ответ для ${replyingTo.querySelector('.comment-nickname').textContent}`;
      context.hidden = false;
      submit.textContent = 'Добавить ответ';
      (nickname.value.trim() ? body : nickname).focus();
    }
    if (event.target.closest('[data-cancel-reply]')) {
      const original = replyingTo?.querySelector('[data-reply]');
      resetReply();
      original?.focus();
    }
  });

  for (const input of [nickname, body]) {
    input.addEventListener('input', () => input.setCustomValidity(''));
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    for (const input of [nickname, body]) {
      input.setCustomValidity(input.value.trim() ? '' : 'Заполните это поле.');
    }
    if (!form.reportValidity()) return;
    const depth = replyingTo ? Number(replyingTo.dataset.depth) + 1 : 1;
    if (depth > 3) return;
    const item = document.createElement('li');
    item.className = 'comment-item';
    item.dataset.depth = String(depth);
    item.innerHTML = '<article tabindex="-1"><header class="comment-header"><strong class="comment-nickname"></strong><time></time></header><p class="comment-body"></p></article>';
    const article = item.querySelector('article');
    const name = item.querySelector('.comment-nickname');
    name.id = `comment-name-${++nextId}`;
    name.textContent = nickname.value.trim();
    const createdAt = new Date();
    const time = item.querySelector('time');
    time.dateTime = createdAt.toISOString();
    time.textContent = createdAt.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    time.title = createdAt.toLocaleString('ru-RU');
    article.setAttribute('aria-labelledby', name.id);
    item.querySelector('.comment-body').textContent = body.value.trim();
    if (depth < 3) {
      const reply = document.createElement('button');
      reply.type = 'button';
      reply.className = 'comment-text-button';
      reply.dataset.reply = '';
      reply.textContent = 'Ответить';
      reply.setAttribute('aria-label', `Ответить ${nickname.value.trim()}`);
      article.append(reply);
    }
    let destination = list;
    if (replyingTo) {
      destination = replyingTo.querySelector(':scope > .comment-replies');
      if (!destination) {
        destination = document.createElement('ol');
        destination.className = 'comment-replies';
        destination.setAttribute('aria-label', `Ответы для ${replyingTo.querySelector('.comment-nickname').textContent}`);
        replyingTo.append(destination);
      }
    }
    destination.append(item);
    list.hidden = false;
    body.value = '';
    resetReply();
    status.textContent = `Пробный комментарий добавлен. Всего: ${nextId}.`;
    article.focus();
  });
}
