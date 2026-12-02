import { randomUUID } from 'node:crypto';
import { database } from './database.js';

const insertItem = database.prepare(`
  INSERT INTO items (id, type, name, mime_type, content, created_at)
  VALUES (?, ?, ?, ?, ?, ?)
`);
const selectItems = database.prepare(`
  SELECT id, type, name, mime_type AS mimeType, created_at AS createdAt
  FROM items
  WHERE (? IS NULL OR type = ?)
  ORDER BY created_at DESC
`);
const selectItem = database.prepare(`
  SELECT id, type, name, mime_type AS mimeType, content,
         created_at AS createdAt
  FROM items
  WHERE id = ?
`);
const removeItem = database.prepare('DELETE FROM items WHERE id = ?');

export function saveItem({ type, name, mimeType, content }) {
  const item = {
    id: randomUUID(),
    type,
    name,
    mimeType,
    createdAt: new Date().toISOString(),
  };

  insertItem.run(
    item.id,
    item.type,
    item.name,
    item.mimeType,
    Buffer.from(content),
    item.createdAt,
  );

  return item;
}

export function listItems(type = null) {
  return selectItems.all(type, type);
}

export function findItem(id) {
  const item = selectItem.get(id);
  return item && { ...item, content: Buffer.from(item.content) };
}

const updateItemNameStmt = database.prepare('UPDATE items SET name = ? WHERE id = ?');

export function updateItemName(id, name) {
  return Number(updateItemNameStmt.run(name, id).changes) > 0;
}

export function deleteItem(id) {
  return Number(removeItem.run(id).changes) > 0;
}

// --- Content table (structured JSON) ---

const upsertContent = database.prepare(`
  INSERT INTO content (id, type, data, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    data = excluded.data,
    updated_at = excluded.updated_at
`);

const selectContent = database.prepare(`
  SELECT id, type, data, created_at AS createdAt, updated_at AS updatedAt
  FROM content
  WHERE type = ?
  ORDER BY json_extract(data, '$.number'), created_at
`);

const selectContentById = database.prepare(`
  SELECT id, type, data, created_at AS createdAt, updated_at AS updatedAt
  FROM content
  WHERE id = ?
`);

const deleteContent = database.prepare('DELETE FROM content WHERE id = ?');

export function saveContent({ type, id, data }) {
  const now = new Date().toISOString();
  const recordId = id || randomUUID();
  const record = {
    id: recordId,
    type,
    data: JSON.stringify(data),
    createdAt: now,
    updatedAt: now,
  };

  // If updating existing, preserve created_at
  if (id) {
    const existing = selectContentById.get(id);
    if (existing) {
      record.createdAt = existing.createdAt;
    }
  }

  upsertContent.run(record.id, record.type, record.data, record.createdAt, record.updatedAt);
  return { ...record, data: JSON.parse(record.data) };
}

export function listContent(type) {
  const rows = selectContent.all(type);
  return rows.map(row => ({ ...row, data: JSON.parse(row.data) }));
}

export function findContent(id) {
  const row = selectContentById.get(id);
  return row ? { ...row, data: JSON.parse(row.data) } : null;
}

export function deleteContentItem(id) {
  return Number(deleteContent.run(id).changes) > 0;
}
