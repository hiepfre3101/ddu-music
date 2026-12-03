const crypto = require('node:crypto');
const config = require('../config');

/**
 * Lưu file âm thanh lên Cloudinary qua REST API có chữ ký (không cần SDK).
 * Cloudinary xếp âm thanh vào resource_type "video".
 * Tài liệu: https://cloudinary.com/documentation/upload_images#authenticated_requests
 */
const API_BASE = 'https://api.cloudinary.com/v1_1';
const RESOURCE_TYPE = 'video';
const UPLOAD_FOLDER = 'ddu-music-hub/tracks';

const MIME_BY_FORMAT = Object.freeze({ mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav' });

/** Chữ ký = SHA-1 của các tham số sắp theo tên (a=1&b=2) nối với api_secret. */
function signParams(params, apiSecret) {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
  return crypto
    .createHash('sha1')
    .update(toSign + apiSecret)
    .digest('hex');
}

function getCredentials() {
  const { cloudName, apiKey, apiSecret } = config.cloudinary;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Thiếu CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET');
  }
  return { cloudName, apiKey, apiSecret };
}

async function postSigned(action, params, file) {
  const { cloudName, apiKey, apiSecret } = getCredentials();
  const signedParams = { ...params, timestamp: Math.floor(Date.now() / 1000) };
  const form = new FormData();
  for (const [key, value] of Object.entries(signedParams)) form.append(key, String(value));
  form.append('api_key', apiKey);
  form.append('signature', signParams(signedParams, apiSecret));
  if (file) form.append('file', file);

  const response = await fetch(`${API_BASE}/${cloudName}/${RESOURCE_TYPE}/${action}`, {
    method: 'POST',
    body: form,
  });
  const body = await response.json();
  if (!response.ok) {
    throw new Error(`Cloudinary ${action} thất bại: ${body?.error?.message ?? response.status}`);
  }
  return body;
}

async function upload(buffer, { format }) {
  const file = new Blob([buffer], { type: MIME_BY_FORMAT[format] });
  const body = await postSigned('upload', { folder: UPLOAD_FOLDER }, file);
  return { url: body.secure_url, publicId: body.public_id };
}

async function remove(publicId) {
  await postSigned('destroy', { public_id: publicId, invalidate: true });
}

module.exports = { upload, remove, signParams };
