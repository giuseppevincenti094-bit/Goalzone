// Selettore di emoji per messaggi, commenti e post: <button data-emoji="id del campo">.
(() => {
  const GROUPS = {
    'Sport':'⚽ 🏀 🏐 🏈 ⚾ 🎾 🏉 🏏 🏑 🏒 🏓 🏸 🥊 🥅 🏟️ 🏆 🥇 🥈 🥉 🏅 🎽 👟 🏃 🚴 🏊 ⛹️ 🏋️ 🎯',
    'Faccine':'😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 😉 😍 🥰 😘 😋 😜 🤪 😎 🤩 🥳 😏 🤔 😐 🙄 😬 😴 😢 😭 😤 😡 🤯 😱 😳 🥵 🥶 🤗 🤭 🤫 😷 🤕',
    'Gesti':'👍 👎 👏 🙌 🙏 🤝 💪 👊 ✊ ✌️ 🤞 🤟 🤘 👌 👋 🫶',
    'Simboli':'❤️ 🧡 💛 💚 💙 💜 🖤 🤍 💔 🔥 ⚡ ⭐ 🌟 ✨ 💯 💥 🎉 🎊 👑 🚀 📣 ✅ ❌ ❓ ❗ ⏰ 📍 📅'
  };
  const html = Object.entries(GROUPS).map(([name, list]) =>
    `<div class="emoji-name">${name}</div><div class="emoji-grid">${list.split(' ').map(e => `<button type="button">${e}</button>`).join('')}</div>`).join('');
  let panel = null;
  let opener = null;

  function close(){
    panel?.remove();
    opener?.setAttribute('aria-expanded', 'false');
    panel = opener = null;
  }
  globalThis.closeEmoji = close;

  function insert(input, emoji){
    if(input.disabled || (input.maxLength > 0 && input.value.length + emoji.length > input.maxLength)) return;
    const start = input.selectionStart ?? input.value.length;
    input.setRangeText(emoji, start, input.selectionEnd ?? start, 'end');
    // Sul telefono il campo non prende il focus, altrimenti la tastiera coprirebbe le emoji.
    if(matchMedia('(hover:hover)').matches) input.focus();
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-emoji]');
    if(button){
      const same = opener === button;
      close();
      const input = document.getElementById(button.dataset.emoji);
      if(same || input.disabled) return;
      opener = button;
      panel = document.createElement('div');
      panel.className = 'emoji-panel';
      panel.setAttribute('role', 'group');
      panel.setAttribute('aria-label', 'Emoji');
      panel.innerHTML = html;
      button.closest('[data-emoji-row]').before(panel);
      button.setAttribute('aria-expanded', 'true');
      return;
    }
    if(!panel) return;
    if(panel.contains(event.target)){
      const emoji = event.target.closest('button');
      if(emoji) insert(document.getElementById(opener.dataset.emoji), emoji.textContent);
    } else if(event.target.id !== opener.dataset.emoji) close();
  });
  document.addEventListener('keydown', event => { if(event.key === 'Escape') close(); });
})();
