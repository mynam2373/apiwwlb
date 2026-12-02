import express, { Router } from 'express';
import { extname } from 'node:path';
import { ApiError } from '../errors.js';
import { readUpload } from './fileupload.js';
import { saveItem } from '../storage.js';

const router = Router();
const signatures = {
  '.png': { mimeType: 'image/png', bytes: Buffer.from('89504e470d0a1a0a', 'hex') },
  '.jpg': { mimeType: 'image/jpeg', bytes: Buffer.from('ffd8ff', 'hex') },
  '.jpeg': { mimeType: 'image/jpeg', bytes: Buffer.from('ffd8ff', 'hex') },
};

router.post('/', express.raw({ type: () => true, limit: '50mb' }), (req, res) => {
  const upload = readUpload(req);
  const signature = signatures[extname(upload.name).toLowerCase()];

  if (
    !signature
    || upload.mimeType !== signature.mimeType
    || !upload.content.subarray(0, signature.bytes.length).equals(signature.bytes)
  ) {
    throw new ApiError(415, 'Image uploads must be valid PNG or JPEG files.');
  }

  const item = saveItem({ ...upload, type: 'image' });
  res.status(201).json({ item });
});

export default router;