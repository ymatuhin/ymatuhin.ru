import { discussion, save } from './discussion.js';

const comments = document.querySelector('[data-comments]');
if (comments) {
  const status = comments.querySelector('[data-comment-status]');
  const list = comments.querySelector('.comments-list');
  const form = comments.querySelector('form');
  const fieldset = form?.querySelector('fieldset');
  const nickname = form?.elements.nickname;
  const body = form?.elements.body;
  const context = form?.querySelector('.comment-reply-context');
  const submit = form?.querySelector('[type="submit"]');
  let replyingTo = null;
  let canComment = false;
  let turnstileStatus = false;

  function setStatus(message, { loading = false, error = false } = {}) {
    turnstileStatus = false;
    if (!status) return;
    status.textContent = message;
    status.toggleAttribute('data-loading', loading);
    status.toggleAttribute('data-error', error);
  }

  function setTurnstileStatus(message, options) {
    setStatus(message, options);
    turnstileStatus = true;
  }

  try {
    if (!list || !form || !fieldset || !nickname || !body || !context || !submit) {
      throw new Error('Comments markup is incomplete.');
    }
    const data = await discussion;
    canComment = Boolean(data?.comments && data.siteKey && !data.readonly);

    if (!data?.comments) {
      fieldset.hidden = true;
      setStatus('Не удалось загрузить комментарии.', { error: true });
    } else {
      // Older backups can contain deleted comments without any remaining replies.
      const parents = new Set();
      for (const comment of data.comments.toReversed()) {
        if (comment.nickname || parents.has(comment.id)) parents.add(comment.parent);
      }
      for (const comment of data.comments) {
        if (comment.nickname || parents.has(comment.id)) appendComment(comment);
      }
      if (!canComment) {
        fieldset.hidden = true;
        setStatus('Добавление комментариев временно недоступно.');
      } else {
        fieldset.hidden = false;
        fieldset.disabled = false;
        submit.disabled = true;
        setStatus('');
        form.addEventListener('focusin', () => {
          setTurnstileStatus('Загрузка проверки Cloudflare…', { loading: true });
          const script = document.createElement('script');
          script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
          script.onerror = () => {
            submit.disabled = true;
            setTurnstileStatus('Не удалось загрузить проверку Cloudflare.', { error: true });
          };
          script.onload = () => {
            try {
              const container = form.querySelector('[data-turnstile]');
              if (!window.turnstile || !container) throw new Error('Turnstile is unavailable.');
              if (turnstileStatus) setStatus('');
              window.turnstile.render(container, {
                sitekey: data.siteKey,
                callback: () => {
                  submit.disabled = false;
                  if (turnstileStatus) setStatus('');
                },
                'expired-callback': () => {
                  submit.disabled = true;
                  setTurnstileStatus('Проверка Cloudflare истекла. Пройдите её ещё раз.', { error: true });
                },
                'timeout-callback': () => {
                  submit.disabled = true;
                  setTurnstileStatus('Не удалось пройти проверку Cloudflare. Попробуйте ещё раз.', { error: true });
                },
                'error-callback': () => {
                  submit.disabled = true;
                  setTurnstileStatus('Не удалось пройти проверку Cloudflare.', { error: true });
                },
              });
            } catch {
              submit.disabled = true;
              setTurnstileStatus('Не удалось загрузить проверку Cloudflare.', { error: true });
            }
          };
          document.head.append(script);
        }, { once: true });
      }
    }
  } catch {
    canComment = false;
    if (fieldset) fieldset.hidden = true;
    setStatus('Не удалось загрузить комментарии.', { error: true });
  } finally {
    comments.removeAttribute('aria-busy');
  }

  function resetReply() {
    replyingTo = null;
    context.hidden = true;
    submit.textContent = 'Добавить комментарий';
  }

  if (canComment) {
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
      setStatus('Отправка комментария…', { loading: true });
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
        setStatus('Комментарий добавлен.');
        article.focus();
      } catch {
        setStatus('Не удалось добавить комментарий. Попробуйте ещё раз.', { error: true });
      } finally {
        fieldset.disabled = false;
        submit.disabled = true;
        window.turnstile?.reset();
      }
    });
  }

  function appendComment(comment) {
    const { id, parent, depth } = comment;
    const parentItem = parent && list.querySelector(`[data-id="${parent}"]`);
    const item = document.createElement('li');
    item.className = 'comment-item';
    item.dataset.id = id;
    item.dataset.depth = String(depth);
    let article;
    if (comment.nickname) {
      article = appendArticle(item, comment);
    } else {
      const label = document.createElement('span');
      label.className = 'comment-deleted';
      label.textContent = comment.body;
      item.append(label);
    }
    let destination = list;
    if (parentItem) {
      destination = parentItem.querySelector(':scope > .comment-replies');
      if (!destination) {
        destination = document.createElement('ol');
        destination.className = 'comment-replies';
        const parentName = parentItem.querySelector('.comment-nickname')?.textContent;
        destination.setAttribute('aria-label', parentName ? `Ответы для ${parentName}` : 'Ответы на удалённый комментарий');
        parentItem.append(destination);
      }
    }
    destination.append(item);
    list.hidden = false;
    return article;
  }

  function appendArticle(item, comment) {
    const { id, depth } = comment;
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
    return article;
  }
}
