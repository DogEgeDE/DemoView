export function validateExternalLink(value) {
  if (typeof value !== 'string' || !value.trim()) return '请填写外部页面的跳转链接。';
  const address = value.trim();
  let url;
  try {
    url = new URL(address);
  } catch {
    return '请输入完整有效的外部链接。';
  }
  if (url.protocol !== 'https:') return '外部链接必须使用 HTTPS 协议。';
  if (!/^https:\/\//i.test(address) || /\s/.test(address) || address.length > 2048 || url.username || url.password) {
    return '请输入完整有效的外部链接。';
  }
  if (url.hostname.startsWith('[') || /^\d+(?:\.\d+){3}$/.test(url.hostname)) {
    return '外部链接必须使用域名，不支持 IP 地址。';
  }
  const labels = url.hostname.split('.');
  if (url.hostname.length > 253 || labels.length < 2
    || labels.some(label => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))) {
    return '外部链接必须使用有效的域名。';
  }
  return '';
}
