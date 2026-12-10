export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

export const icon = name => '<i class="icon icon-' + escapeHtml(name) + '" aria-hidden="true"></i>';
export const entranceIcon = row => row.iconImage
  ? `<img class="entrance-icon-image" src="${escapeHtml(row.iconImage)}" alt="">`
  : icon(row.icon || 'image');
export const link = path => '#' + escapeHtml(path);

export function options(items, current) {
  return items.map(({ value, label }) =>
    '<option value="' + escapeHtml(value) + '"' + (value === current ? ' selected' : '') + '>' + escapeHtml(label) + '</option>'
  ).join('');
}
