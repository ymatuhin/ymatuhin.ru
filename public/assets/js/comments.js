import { discussion, save } from './discussion.js';

const comments = document.querySelector('[data-comments]');
if (comments) {
  const list = comments.querySelector('.comments-list');
  const form = comments.querySelector('form');
  const nickname = form.elements.nickname;
  const body = form.elements.body;
  const context = form.querySelector('.comment-reply-context');
  const submit = form.querySelector('[type="submit"]');
  const status = form.querySelector('[data-comment-status]');
  let replyingTo = null;
  const fieldset = form.querySelector('fieldset');
  const data = await discussion;
  const canComment = Boolean(data?.comments && data.siteKey && !data.readonly);
  for (const comment of data?.comments || []) appendComment(comment);

  if (!data?.comments) {
    fieldset.hidden = true;
    status.textContent = 'Не удалось загрузить комментарии.';
  } else if (!canComment) {
    fieldset.hidden = true;
    status.textContent = 'Добавление комментариев временно недоступно.';
  } else {
    fieldset.hidden = false;
    fieldset.disabled = false;
    submit.disabled = true;
    form.addEventListener('focusin', () => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.onerror = () => { status.textContent = 'Не удалось загрузить проверку Cloudflare.'; };
      script.onload = () => {
        window.turnstile.render(form.querySelector('[data-turnstile]'), {
          sitekey: data.siteKey,
          callback: () => { submit.disabled = false; },
          'expired-callback': () => { submit.disabled = true; },
        });
      };
      document.head.append(script);
    }, { once: true });
  }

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

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    for (const input of [nickname, body]) {
      input.setCustomValidity(input.value.trim() ? '' : 'Заполните это поле.');
    }
    if (!form.reportValidity()) return;
    if (submit.disabled || fieldset.disabled) return;
    const token = new FormData(form).get('cf-turnstile-response');
    fieldset.disabled = true;
    try {
      const response = await save({
        type: 'comment',
        note: comments.dataset.comments,
        nickname: nickname.value.trim(),
        body: body.value.trim(),
        parent: replyingTo ? Number(replyingTo.dataset.id) : null,
        token,
      });
      const article = appendComment(await response.json());
      body.value = '';
      resetReply();
      status.textContent = 'Комментарий добавлен.';
      article.focus();
    } catch {
      status.textContent = 'Не удалось добавить комментарий. Попробуйте ещё раз.';
    } finally {
      fieldset.disabled = false;
      submit.disabled = true;
      window.turnstile.reset();
    }
  });

  function appendComment(comment) {
    const { id, parent, depth } = comment;
    const parentItem = parent && list.querySelector(`[data-id="${parent}"]`);
    const item = document.createElement('li');
    item.className = 'comment-item';
    item.dataset.id = id;
    item.dataset.depth = String(depth);
    item.innerHTML = '<article tabindex="-1"><header class="comment-header"><strong class="comment-nickname"></strong><time></time></header><p class="comment-body"></p></article>';
    const article = item.querySelector('article');
    const name = item.querySelector('.comment-nickname');
    name.id = `comment-name-${id}`;
    name.textContent = comment.nickname;
    const createdAt = new Date(comment.created);
    const time = item.querySelector('time');
    time.dateTime = createdAt.toISOString();
    time.textContent = createdAt.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' });
    time.title = createdAt.toLocaleString('ru-RU');
    article.setAttribute('aria-labelledby', name.id);
    item.querySelector('.comment-body').textContent = comment.body;
    if (canComment && depth < 3) {
      const reply = document.createElement('button');
      reply.type = 'button';
      reply.className = 'comment-text-button';
      reply.dataset.reply = '';
      reply.textContent = 'Ответить';
      reply.setAttribute('aria-label', `Ответить ${comment.nickname}`);
      article.append(reply);
    }
    let destination = list;
    if (parentItem) {
      destination = parentItem.querySelector(':scope > .comment-replies');
      if (!destination) {
        destination = document.createElement('ol');
        destination.className = 'comment-replies';
        destination.setAttribute('aria-label', `Ответы для ${parentItem.querySelector('.comment-nickname').textContent}`);
        parentItem.append(destination);
      }
    }
    destination.append(item);
    list.hidden = false;
    return article;
  }
}
