import site from '../../config/site.js';

function configured(env) {
  return env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_WEBHOOK_SECRET && /^[1-9]\d*$/.test(env.TELEGRAM_CHAT_ID);
}

async function telegram(env, method, params) {
  const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, ...params }),
  });
  const result = await response.json();
  if (result.ok) return;
  // Telegram can deliver the same button press twice.
  if (result.description?.includes('message is not modified')) return;
  throw new Error(`Telegram ${method}: ${response.status}`);
}

function keyboard(id, confirming = false) {
  const buttons = confirming ? [
    { text: 'Да, удалить', callback_data: `confirm:${id}` },
    { text: 'Отмена', callback_data: `cancel:${id}` },
  ] : [{ text: 'Удалить', callback_data: `delete:${id}` }];
  return { inline_keyboard: [buttons] };
}

export async function notifyComment(env, note, { id, nickname, body }) {
  if (!configured(env)) return;
  const text = `Комментарий №${id}\n${site.url}${note}\n\n${nickname}\n${body}`;
  try {
    await telegram(env, 'sendMessage', {
      text: text.length > 4096 ? text.slice(0, 4095).toWellFormed() + '…' : text,
      link_preview_options: { is_disabled: true },
      reply_markup: keyboard(id),
    });
  } catch {
    console.error(`Не удалось отправить в Telegram комментарий №${id}`);
  }
}

export async function onRequestPost({ request, env }) {
  if (!configured(env) || request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== env.TELEGRAM_WEBHOOK_SECRET) {
    return new Response(null, { status: 403 });
  }
  const { callback_query: query } = await request.json();
  const message = query?.message;
  const match = /^(delete|confirm|cancel):([1-9]\d*)$/.exec(query?.data);
  if (!match || message?.chat.type !== 'private' || String(message.chat.id) !== env.TELEGRAM_CHAT_ID ||
      query.from.id !== message.chat.id ||
      !message.reply_markup?.inline_keyboard.flat().some(button => button.callback_data === query.data)) {
    return new Response(null, { status: 204 });
  }

  const [, action, id] = match;
  const message_id = message.message_id;
  if (action === 'confirm') {
    // Clear the author first, then prune empty branches from the deepest replies up.
    // Never DELETE a parent with replies: the foreign key would cascade.
    const comment = await env.DB.prepare(`
      UPDATE comments SET nickname = '', body = 'Комментарий удалён' WHERE id = ? RETURNING note
    `).bind(id).first();
    if (comment) {
      const prune = env.DB.prepare(`
        DELETE FROM comments
        WHERE note = ? AND depth = ? AND nickname = ''
          AND NOT EXISTS (SELECT 1 FROM comments reply WHERE reply.parent = comments.id)
      `);
      await env.DB.batch([3, 2, 1].map(depth => prune.bind(comment.note, depth)));
    }
    await telegram(env, 'editMessageText', { message_id, text: `Комментарий №${id} удалён` });
  } else {
    await telegram(env, 'editMessageReplyMarkup', { message_id, reply_markup: keyboard(id, action === 'delete') });
  }
  return Response.json({ method: 'answerCallbackQuery', callback_query_id: query.id });
}
