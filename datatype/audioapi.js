import express, { Router } from 'express';
import { ApiError } from '../errors.js';
import { readUpload } from './fileupload.js';
import { saveItem } from '../storage.js';

const router = Router();

router.post('/', express.raw({ type: () => true, limit: '50mb' }), (req, res) => {
  const upload = readUpload(req);

  if (!upload.mimeType.startsWith('audio/')) {
    throw new ApiError(415, 'Audio uploads require an audio/* Content-Type.');
  }

  const item = saveItem({ ...upload, type: 'audio' });
  res.status(201).json({ item });
});

export default router;