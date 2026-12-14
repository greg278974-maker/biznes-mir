/* Мелкие помощники для работы со страницей. Логики игры здесь нет. */
export const $=id=>document.getElementById(id);
export const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
