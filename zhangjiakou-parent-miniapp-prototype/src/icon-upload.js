export const iconUploadAccept = 'image/png,image/jpeg,image/webp';
const maxFileSize = 2 * 1024 * 1024;

export function isUploadedIcon(value) {
  return typeof value === 'string' && value.length <= 100000
    && /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}

export async function readUploadedIcon(file) {
  if (!iconUploadAccept.split(',').includes(file.type)) {
    throw new Error('请上传 PNG、JPG 或 WebP 格式的图标。');
  }
  if (file.size > maxFileSize) throw new Error('图标大小不能超过 2MB，请更换图片。');
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 128 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const image = canvas.toDataURL('image/png');
    if (!isUploadedIcon(image)) throw new Error('Invalid icon');
    return image;
  } catch {
    throw new Error('图片无法读取，请更换有效的图标文件。');
  } finally {
    bitmap?.close();
  }
}
