import { ApiError } from '../errors.js';

export function readUpload(req) {
  const name = req.query.filename;
  const mimeType = req.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
  const content = req.body;

  if (
    typeof name !== 'string'
    || !name.trim()
    || name.length > 255
    || /[\\/\u0000-\u001f]/.test(name)
  ) {
    throw new ApiError(400, 'Provide a filename without path separators.');
  }

  if (!Buffer.isBuffer(content) || content.length === 0) {
    throw new ApiError(400, 'The request body must contain a non-empty file.');
  }

  if (!mimeType) {
    throw new ApiError(415, 'Provide the file MIME type in Content-Type.');
  }

  return { name: name.trim(), mimeType, content };
}
