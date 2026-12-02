import express, { Router } from 'express';
import { ApiError } from './errors.js';
import { deleteItem, findItem, listItems, updateItemName } from './storage.js';
import { deleteContentItem, findContent, listContent, saveContent } from './storage.js';
import audioApi from './datatype/audioapi.js';
import imageApi from './datatype/imgapi.js';
import textApi from './datatype/textapi.js';

const router = Router();
const validTypes = new Set(['text', 'audio', 'image']);

router.use('/text', textApi);
router.use('/audio', audioApi);
router.use('/images', imageApi);

// --- Generic binary items (existing) ---
router.get('/items', (_req, res) => {
  const { type } = _req.query;

  if (type !== undefined && (typeof type !== 'string' || !validTypes.has(type))) {
    throw new ApiError(400, 'Type must be text, audio, or image.');
  }

  res.json({ items: listItems(type ?? null) });
});

router.get('/items/:id', (_req, res) => {
  const item = findItem(_req.params.id);
  if (!item) {
    throw new ApiError(404, 'Item not found.');
  }

  res.setHeader('Content-Type', item.mimeType);
  res.setHeader('Content-Length', item.content.length);
  res.send(item.content);
});

router.patch('/items/:id/name', express.json(), (req, res) => {
  const { name } = req.body;
  if (!name || typeof name !== 'string' || !name.trim()) {
    throw new ApiError(400, 'A non-empty name is required.');
  }
  if (!updateItemName(req.params.id, name.trim())) {
    throw new ApiError(404, 'Item not found.');
  }
  res.json({ success: true });
});

router.delete('/items/:id', (req, res) => {
  if (!deleteItem(req.params.id)) {
    throw new ApiError(404, 'Item not found.');
  }

  res.status(204).end();
});

// --- Structured content (novel data) ---

// novelSettings - singleton
router.get('/novel-settings', (_req, res) => {
  const items = listContent('novelSettings');
  res.json({ settings: items[0]?.data || null });
});

router.post('/novel-settings', express.json(), (req, res) => {
  const data = req.body;
  if (!data || typeof data !== 'object') {
    throw new ApiError(400, 'Request body must be a JSON object.');
  }
  // Singleton: use fixed ID
  const saved = saveContent({ type: 'novelSettings', id: 'singleton', data });
  res.status(201).json({ settings: saved.data });
});

// volumes - ordered list
router.get('/volumes', (_req, res) => {
  const volumes = listContent('volume');
  res.json({ volumes });
});

router.get('/volumes/:id', (req, res) => {
  const volume = findContent(req.params.id);
  if (!volume || volume.type !== 'volume') {
    throw new ApiError(404, 'Volume not found.');
  }
  res.json({ volume: volume.data });
});

router.post('/volumes', express.json(), (req, res) => {
  const data = req.body;
  if (!data || typeof data !== 'object') {
    throw new ApiError(400, 'Request body must be a JSON object.');
  }
  if (typeof data.number !== 'number') {
    throw new ApiError(400, 'Volume must have a numeric "number" field for ordering.');
  }
  const saved = saveContent({ type: 'volume', data });
  res.status(201).json({ volume: saved.data });
});

router.put('/volumes/:id', express.json(), (req, res) => {
  const data = req.body;
  if (!data || typeof data !== 'object') {
    throw new ApiError(400, 'Request body must be a JSON object.');
  }
  const existing = findContent(req.params.id);
  if (!existing || existing.type !== 'volume') {
    throw new ApiError(404, 'Volume not found.');
  }
  const saved = saveContent({ type: 'volume', id: req.params.id, data });
  res.json({ volume: saved.data });
});

router.delete('/volumes/:id', (req, res) => {
  const existing = findContent(req.params.id);
  if (!existing || existing.type !== 'volume') {
    throw new ApiError(404, 'Volume not found.');
  }
  if (!deleteContentItem(req.params.id)) {
    throw new ApiError(404, 'Volume not found.');
  }
  res.status(204).end();
});

// imageLibrary - named images referencing uploaded files
router.get('/image-library', (_req, res) => {
  const images = listContent('imageLibrary');
  res.json({ images });
});

router.post('/image-library', express.json(), (req, res) => {
  const { name, fileId } = req.body;
  if (!name || typeof name !== 'string' || !name.trim()) {
    throw new ApiError(400, 'Image library entry requires a non-empty "name".');
  }
  if (!fileId || typeof fileId !== 'string') {
    throw new ApiError(400, 'Image library entry requires a "fileId" referencing an uploaded image.');
  }
  // Verify the file exists and is an image
  const file = findItem(fileId);
  if (!file || file.type !== 'image') {
    throw new ApiError(400, 'Referenced fileId must be an uploaded image.');
  }
  const saved = saveContent({ type: 'imageLibrary', data: { name: name.trim(), fileId } });
  res.status(201).json({ image: saved.data });
});

router.delete('/image-library/:id', (req, res) => {
  const existing = findContent(req.params.id);
  if (!existing || existing.type !== 'imageLibrary') {
    throw new ApiError(404, 'Image library entry not found.');
  }
  if (!deleteContentItem(req.params.id)) {
    throw new ApiError(404, 'Image library entry not found.');
  }
  res.status(204).end();
});

// --- Gallery (visual asset browser) ---
router.get('/gallery', (_req, res) => {
  const images = listItems('image').map(item => {
    const meta = listContent('imageLibrary').find(c => c.data.fileId === item.id);
    return {
      id: item.id,
      name: item.name,
      mimeType: item.mimeType,
      createdAt: item.createdAt,
      url: `/api/items/${item.id}`,
      ...(meta ? { libraryName: meta.data.name, libraryId: meta.id } : {}),
    };
  });

  const audio = listItems('audio').map(item => {
    const meta = listContent('audioTrack').find(c => c.data.fileId === item.id);
    return {
      id: item.id,
      name: item.name,
      mimeType: item.mimeType,
      createdAt: item.createdAt,
      url: `/api/items/${item.id}`,
      ...(meta ? { trackNombre: meta.data.nombre, trackTipo: meta.data.tipo, trackEventos: meta.data.eventos, trackVolumen: meta.data.volumen, libraryId: meta.id } : {}),
    };
  });

  res.json({ images, audio });
});

// --- Audio Library (globalAudio.pistas) ---

const validAudioTipos = new Set(['musica', 'efecto']);
const validAudioEventos = new Set([
  'musicaFondoGeneral',
  'ambienteModoAlternativo',
  'recogerFragmento',
  'completarLocket',
  'latidoAlternativo',
  'clicAlternativo',
]);

function validateAudioTrack(data, requireFileId = true) {
  if (!data || typeof data !== 'object') {
    throw new ApiError(400, 'Request body must be a JSON object.');
  }
  if (!data.nombre || typeof data.nombre !== 'string' || !data.nombre.trim()) {
    throw new ApiError(400, 'Audio track requires a non-empty "nombre".');
  }
  if (!data.tipo || !validAudioTipos.has(data.tipo)) {
    throw new ApiError(400, `Audio "tipo" must be one of: ${[...validAudioTipos].join(', ')}.`);
  }
  if (!Array.isArray(data.eventos) || data.eventos.length === 0) {
    throw new ApiError(400, 'Audio track requires a non-empty "eventos" array.');
  }
  for (const evento of data.eventos) {
    if (typeof evento !== 'string' || !validAudioEventos.has(evento)) {
      throw new ApiError(400, `Invalid evento "${evento}". Valid: ${[...validAudioEventos].join(', ')}.`);
    }
  }
  if (typeof data.volumen !== 'number' || data.volumen < 0 || data.volumen > 100 || !Number.isInteger(data.volumen)) {
    throw new ApiError(400, 'Audio "volumen" must be an integer between 0 and 100.');
  }
  if (requireFileId) {
    if (!data.fileId || typeof data.fileId !== 'string') {
      throw new ApiError(400, 'Audio track requires a "fileId" referencing an uploaded audio file.');
    }
    const file = findItem(data.fileId);
    if (!file || file.type !== 'audio') {
      throw new ApiError(400, 'Referenced fileId must be an uploaded audio file.');
    }
  }
  return {
    nombre: data.nombre.trim(),
    tipo: data.tipo,
    eventos: data.eventos,
    volumen: data.volumen,
    fileId: data.fileId,
  };
}

router.get('/audio-library', (_req, res) => {
  const tracks = listContent('audioTrack');
  res.json({ tracks });
});

router.get('/audio-library/:id', (_req, res) => {
  const track = findContent(_req.params.id);
  if (!track || track.type !== 'audioTrack') {
    throw new ApiError(404, 'Audio track not found.');
  }
  res.json({ track: track.data });
});

router.post('/audio-library', express.json(), (req, res) => {
  const data = validateAudioTrack(req.body, true);
  const saved = saveContent({ type: 'audioTrack', data });
  res.status(201).json({ track: saved.data });
});

router.put('/audio-library/:id', express.json(), (req, res) => {
  const existing = findContent(req.params.id);
  if (!existing || existing.type !== 'audioTrack') {
    throw new ApiError(404, 'Audio track not found.');
  }
  // fileId is optional on update (can keep existing)
  const data = validateAudioTrack(req.body, false);
  // If fileId not provided, keep existing
  if (!req.body.fileId) {
    data.fileId = existing.data.fileId;
  }
  const saved = saveContent({ type: 'audioTrack', id: req.params.id, data });
  res.json({ track: saved.data });
});

router.delete('/audio-library/:id', (req, res) => {
  const existing = findContent(req.params.id);
  if (!existing || existing.type !== 'audioTrack') {
    throw new ApiError(404, 'Audio track not found.');
  }
  if (!deleteContentItem(req.params.id)) {
    throw new ApiError(404, 'Audio track not found.');
  }
  res.status(204).end();
});

// --- Mailbox (correo / mailSubmission) ---
router.get('/mailbox', (_req, res) => {
  const submissions = listContent('mailSubmission');
  res.json({ submissions });
});

router.post('/mailbox', express.json(), (_req, res) => {
  const { author, message, attachmentFileId } = _req.body;
  const autorTrim = typeof author === 'string' ? author.trim() : 'Anónimo';
  const mensajeTrim = typeof message === 'string' ? message.trim() : '';

  if (autorTrim.length > 80) {
    throw new ApiError(400, 'El nombre no puede superar 80 caracteres.');
  }
  if (mensajeTrim.length > 1000) {
    throw new ApiError(400, 'El mensaje no puede superar 1000 caracteres.');
  }
  if (!mensajeTrim && !attachmentFileId) {
    throw new ApiError(400, 'Escribe un mensaje o adjunta una imagen.');
  }

  let attachment = null;
  if (attachmentFileId) {
    const file = findItem(attachmentFileId);
    if (!file || file.type !== 'image') {
      throw new ApiError(400, 'El archivo adjunto debe ser una imagen válida.');
    }
    attachment = {
      fileId: attachmentFileId,
      name: file.name,
      mimeType: file.mimeType,
    };
  }

  const data = {
    author: autorTrim,
    message: mensajeTrim,
    submittedAt: new Date().toISOString(),
    ...(attachment ? { attachment } : {}),
    reply: null,
    repliedAt: null,
    replyImage: null,
  };

  const saved = saveContent({ type: 'mailSubmission', data });
  res.status(201).json({ submission: saved });
});

router.put('/mailbox/:id/reply', express.json(), (req, res) => {
  const { reply, replyImageFileId } = req.body;
  const existing = findContent(req.params.id);
  if (!existing || existing.type !== 'mailSubmission') {
    throw new ApiError(404, 'Mensaje no encontrado en el buzón.');
  }

  const replyTrim = typeof reply === 'string' ? reply.trim() : '';
  if (replyTrim.length > 2000) {
    throw new ApiError(400, 'La respuesta no puede superar 2000 caracteres.');
  }
  if (!replyTrim && !replyImageFileId) {
    throw new ApiError(400, 'Escribe una respuesta o adjunta una imagen.');
  }

  let replyImage = null;
  if (replyImageFileId) {
    const file = findItem(replyImageFileId);
    if (!file || file.type !== 'image') {
      throw new ApiError(400, 'La imagen de respuesta debe ser válida.');
    }
    replyImage = {
      fileId: replyImageFileId,
      name: file.name,
      mimeType: file.mimeType,
    };
  }

  const updatedData = {
    ...existing.data,
    reply: replyTrim,
    repliedAt: new Date().toISOString(),
    ...(replyImage ? { replyImage } : {}),
  };

  const saved = saveContent({ type: 'mailSubmission', id: req.params.id, data: updatedData });
  res.json({ submission: saved });
});

// ... (after mailbox section)

// --- Fragments (fragmento) ---
router.get('/fragments', (_req, res) => {
  const fragments = listContent('fragmento');
  res.json({ fragments });
});

router.post('/fragments', express.json(), (req, res) => {
  const { orden, titulo, audioFileId, imageFileId, alt } = req.body;

  if (typeof orden !== 'number') {
    throw new ApiError(400, 'Fragment requires numeric "orden".');
  }

  const saved = saveContent({
    type: 'fragmento',
    data: {
      orden,
      titulo,
      audioFileId,
      imageFileId,
      alt,
    }
  });
  res.status(201).json({ fragment: saved.data });
});

router.delete('/fragments/:id', (req, res) => {
  if (!deleteContentItem(req.params.id)) {
    throw new ApiError(404, 'Fragment not found.');
  }
  res.status(204).end();
});

export default router;