import { Router } from 'express';
import { ApiError } from '../errors.js';
import { saveItem } from '../storage.js';

const router = Router();

router.post('/', (req, res) => {
  const { text, title } = req.body ?? {};

  if (typeof text !== 'string' || text.length === 0) {
    throw new ApiError(400, 'The JSON body must include a non-empty text string.');
  }

  if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
    throw new ApiError(400, 'Title must be a non-empty string when provided.');
  }

  const item = saveItem({
    type: 'text',
    name: title?.trim() || 'texto.txt',
    mimeType: 'text/plain; charset=utf-8',
    content: Buffer.from(text, 'utf8'),
  });

  res.status(201).json({ item });
});

export default router;