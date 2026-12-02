import { createClient } from '@sanity/client';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// --- Config ---
const SANITY_PROJECT_ID = 'vru32lc4';
const SANITY_DATASET = 'production';
const SANITY_API_TOKEN = process.env.SANITY_API_TOKEN; // Must have read access
const API_BASE_URL = process.env.API_BASE_URL || 'http://127.0.0.1:3000';

// --- Sanity Client ---
const sanityClient = createClient({
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
  useCdn: false,
  apiVersion: '2024-01-01',
  token: SANITY_API_TOKEN,
});

// --- Helpers ---
async function fetchFromSanity(query) {
  console.log('Fetching from Sanity...');
  const data = await sanityClient.fetch(query);
  return data;
}

async function downloadFile(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to download ${url}: ${res.status}`);
  return res.arrayBuffer();
}

async function uploadBinary(fileBuffer, filename, mimeType, type) {
  const endpoint = `/api/${type === 'image' ? 'images' : type === 'audio' ? 'audio' : 'text'}`;
  const url = `${API_BASE_URL}${endpoint}?filename=${encodeURIComponent(filename)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': mimeType },
    body: Buffer.from(fileBuffer),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(`Upload failed: ${JSON.stringify(err)}`);
  }

  const data = await res.json();
  return data.item.id;
}

async function postContent(endpoint, body) {
  const url = `${API_BASE_URL}${endpoint}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(`POST ${endpoint} failed: ${JSON.stringify(err)}`);
  }

  return res.json();
}

async function putContent(endpoint, body) {
  const url = `${API_BASE_URL}${endpoint}`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(`PUT ${endpoint} failed: ${JSON.stringify(err)}`);
  }

  return res.json();
}

function getMimeType(url) {
  const ext = path.extname(url).toLowerCase();
  const mimeMap = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.ogg': 'audio/ogg',
    '.txt': 'text/plain',
    '.md': 'text/markdown',
  };
  return mimeMap[ext] || 'application/octet-stream';
}

function getTypeFromMime(mimeType) {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('audio/')) return 'audio';
  return 'text';
}

function getFilenameFromUrl(url) {
  return path.basename(url.split('?')[0]) || `file-${Date.now()}`;
}

// --- Main Migration ---
async function migrate() {
  if (!SANITY_API_TOKEN) {
    console.error('ERROR: SANITY_API_TOKEN env var required');
    process.exit(1);
  }

  console.log('=== Starting Migration ===\n');

  // 1. Fetch all data from Sanity (same query as getAppData.js)
  const query = `{
    "settings": *[_type == "novelSettings"][0]{
      title,
      subtitle,
      aboutTitle,
      aboutContent,
      settingTitle,
      settingContent,
      image{asset->{_id, url, metadata{dimensions}}, alt, caption},
      images[]{_key, asset->{_id, url, metadata{dimensions}}, alt, caption}
    },
    "volumes": *[_type == "volume"] | order(number asc) {
      _id,
      title,
      number,
      volumeId,
      tag,
      premise,
      conflict,
      climax,
      summary,
      content,
      image{asset->{_id, url, metadata{dimensions}}, alt, caption},
      images[]{_key, asset->{_id, url, metadata{dimensions}}, alt, caption}
    },
    "mailboxSubmissions": *[_type == "mailSubmission"] | order(submittedAt desc){
      _id,
      author,
      message,
      submittedAt,
      attachment{asset->{_id, url, metadata{dimensions}}, alt},
      reply,
      repliedAt,
      replyImage{asset->{_id, url, metadata{dimensions}}, alt}
    },
    "globalAudio": *[_type == "globalAudio" && _id == "globalAudio"][0]{
      "pistas": pistas[]{
        _key,
        nombre,
        tipo,
        eventos,
        volumen,
        "url": archivo.asset->url
      }
    },
    "imageLibrary": *[_type == "siteImage"] | order(name asc){
      _id,
      name,
      "url": image.asset->url
    }
  }`;

  const data = await fetchFromSanity(query);
  console.log('Fetched data:', {
    settings: !!data.settings,
    volumes: data.volumes?.length || 0,
    mailbox: data.mailboxSubmissions?.length || 0,
    audioTracks: data.globalAudio?.pistas?.length || 0,
    images: data.imageLibrary?.length || 0,
  });

  // Map to track uploaded file IDs
  const fileIdMap = new Map(); // sanityAssetId -> newApiFileId

  // 2. Upload all unique assets (images + audio)
  const assetsToUpload = new Map(); // url -> { mimeType, filename, sanityAssetId }

  // Collect from settings
  if (data.settings?.image?.asset?.url) {
    assetsToUpload.set(data.settings.image.asset.url, {
      mimeType: getMimeType(data.settings.image.asset.url),
      filename: getFilenameFromUrl(data.settings.image.asset.url),
      sanityAssetId: data.settings.image.asset._id,
    });
  }
  if (data.settings?.images) {
    for (const img of data.settings.images) {
      if (img.asset?.url) {
        assetsToUpload.set(img.asset.url, {
          mimeType: getMimeType(img.asset.url),
          filename: getFilenameFromUrl(img.asset.url),
          sanityAssetId: img.asset._id,
        });
      }
    }
  }

  // Collect from volumes
  if (data.volumes) {
    for (const vol of data.volumes) {
      if (vol.image?.asset?.url) {
        assetsToUpload.set(vol.image.asset.url, {
          mimeType: getMimeType(vol.image.asset.url),
          filename: getFilenameFromUrl(vol.image.asset.url),
          sanityAssetId: vol.image.asset._id,
        });
      }
      if (vol.images) {
        for (const img of vol.images) {
          if (img.asset?.url) {
            assetsToUpload.set(img.asset.url, {
              mimeType: getMimeType(img.asset.url),
              filename: getFilenameFromUrl(img.asset.url),
              sanityAssetId: img.asset._id,
            });
          }
        }
      }
    }
  }

  // Collect from mailbox
  if (data.mailboxSubmissions) {
    for (const msg of data.mailboxSubmissions) {
      if (msg.attachment?.asset?.url) {
        assetsToUpload.set(msg.attachment.asset.url, {
          mimeType: getMimeType(msg.attachment.asset.url),
          filename: getFilenameFromUrl(msg.attachment.asset.url),
          sanityAssetId: msg.attachment.asset._id,
        });
      }
      if (msg.replyImage?.asset?.url) {
        assetsToUpload.set(msg.replyImage.asset.url, {
          mimeType: getMimeType(msg.replyImage.asset.url),
          filename: getFilenameFromUrl(msg.replyImage.asset.url),
          sanityAssetId: msg.replyImage.asset._id,
        });
      }
    }
  }

  // Collect from globalAudio
  if (data.globalAudio?.pistas) {
    for (const track of data.globalAudio.pistas) {
      if (track.url) {
        assetsToUpload.set(track.url, {
          mimeType: getMimeType(track.url),
          filename: getFilenameFromUrl(track.url),
          sanityAssetId: track._key || `audio-${track.nombre}`,
        });
      }
    }
  }

  // Collect from imageLibrary
  if (data.imageLibrary) {
    for (const img of data.imageLibrary) {
      if (img.url) {
        assetsToUpload.set(img.url, {
          mimeType: getMimeType(img.url),
          filename: getFilenameFromUrl(img.url),
          sanityAssetId: img._id,
        });
      }
    }
  }

  console.log(`\nUploading ${assetsToUpload.size} unique assets...`);
  for (const [url, info] of assetsToUpload) {
    try {
      const buffer = await downloadFile(url);
      const type = getTypeFromMime(info.mimeType);
      const fileId = await uploadBinary(buffer, info.filename, info.mimeType, type);
      fileIdMap.set(info.sanityAssetId, fileId);
      console.log(`  ✓ ${info.filename} (${type}) -> ${fileId}`);
    } catch (err) {
      console.error(`  ✗ Failed ${info.filename}: ${err.message}`);
    }
  }

  // 3. Migrate novelSettings (singleton)
  if (data.settings) {
    console.log('\nMigrating novelSettings...');
    const settings = { ...data.settings };
    // Remove Sanity-specific fields, keep only our schema fields
    const cleanSettings = {
      title: settings.title,
      subtitle: settings.subtitle,
      aboutTitle: settings.aboutTitle,
      aboutContent: settings.aboutContent,
      settingTitle: settings.settingTitle,
      settingContent: settings.settingContent,
    };
    await postContent('/api/novel-settings', cleanSettings);
    console.log('  ✓ novelSettings migrated');
  }

  // 4. Migrate volumes
  if (data.volumes) {
    console.log('\nMigrating volumes...');
    for (const vol of data.volumes) {
      // Extract numeric order from number string (e.g., "Volumen 1" -> 1)
      let volumeNumber = vol.number;
      if (typeof volumeNumber === 'string') {
        const match = volumeNumber.match(/(\d+)/);
        volumeNumber = match ? parseInt(match[1], 10) : 0;
      } else if (typeof volumeNumber !== 'number') {
        volumeNumber = 0;
      }

      const cleanVol = {
        number: volumeNumber,
        title: vol.title,
        volumeId: vol.volumeId,
        tag: vol.tag,
        premise: vol.premise,
        conflict: vol.conflict,
        climax: vol.climax,
        summary: vol.summary,
        content: vol.content,
        image: vol.image?.asset?._id ? fileIdMap.get(vol.image.asset._id) : null,
        images: vol.images?.map(img => ({
          fileId: img.asset?._id ? fileIdMap.get(img.asset._id) : null,
          alt: img.alt,
          caption: img.caption,
        })).filter(i => i.fileId) || [],
      };
      await postContent('/api/volumes', cleanVol);
      console.log(`  ✓ Volume ${vol.number}: ${vol.title}`);
    }
  }

  // 5. Migrate imageLibrary (siteImage)
  if (data.imageLibrary) {
    console.log('\nMigrating imageLibrary...');
    for (const img of data.imageLibrary) {
      const fileId = fileIdMap.get(img._id);
      if (fileId) {
        await postContent('/api/image-library', { name: img.name, fileId });
        console.log(`  ✓ ${img.name} -> ${fileId}`);
      } else {
        console.log(`  ✗ ${img.name} - missing fileId`);
      }
    }
  }

  // 6. Migrate audioLibrary (globalAudio.pistas)
  if (data.globalAudio?.pistas) {
    console.log('\nMigrating audioLibrary...');
    for (const track of data.globalAudio.pistas) {
      const fileId = fileIdMap.get(track._key || `audio-${track.nombre}`);
      // Default volumen to 50 if null/undefined (Sanity allowed null, but new API requires 0-100)
      const volumen = typeof track.volumen === 'number' && Number.isInteger(track.volumen) && track.volumen >= 0 && track.volumen <= 100
        ? track.volumen
        : 50;

      if (fileId) {
        await postContent('/api/audio-library', {
          nombre: track.nombre,
          tipo: track.tipo,
          eventos: track.eventos,
          volumen,
          fileId,
        });
        console.log(`  ✓ ${track.nombre} (${track.tipo}) -> ${fileId}`);
      } else {
        console.log(`  ✗ ${track.nombre} - missing fileId`);
      }
    }
  }

  // 7. Migrate mailboxSubmissions
  if (data.mailboxSubmissions) {
    console.log('\nMigrating mailboxSubmissions...');
    for (const msg of data.mailboxSubmissions) {
      let attachment = null;
      if (msg.attachment?.asset?._id) {
        const fileId = fileIdMap.get(msg.attachment.asset._id);
        if (fileId) {
          attachment = {
            fileId,
            name: getFilenameFromUrl(msg.attachment.asset.url),
            mimeType: getMimeType(msg.attachment.asset.url),
          };
        }
      }

      let replyImage = null;
      if (msg.replyImage?.asset?._id) {
        const fileId = fileIdMap.get(msg.replyImage.asset._id);
        if (fileId) {
          replyImage = {
            fileId,
            name: getFilenameFromUrl(msg.replyImage.asset.url),
            mimeType: getMimeType(msg.replyImage.asset.url),
          };
        }
      }

      const body = {
        author: msg.author,
        message: msg.message,
        submittedAt: msg.submittedAt,
        ...(attachment ? { attachment } : {}),
        ...(msg.reply ? { reply: msg.reply, repliedAt: msg.repliedAt } : {}),
        ...(replyImage ? { replyImage } : {}),
      };

      // Use POST for new submissions (public endpoint)
      const result = await postContent('/api/mailbox', body);
      const submissionId = result.item?.id;
      console.log(`  ✓ From ${msg.author} at ${msg.submittedAt}`);

      // If there was a reply, migrate it via PUT /reply (now works without auth)
      if (msg.reply && submissionId) {
        const replyBody = {
          reply: msg.reply,
          repliedAt: msg.repliedAt,
          ...(replyImage ? { replyImage } : {}),
        };
        await putContent(`/api/mailbox/${submissionId}/reply`, replyBody);
        console.log(`    ↳ Reply migrated`);
      }
    }
  }

  console.log('\n=== Migration Complete ===');
  console.log('Verify at:', `${API_BASE_URL}/api/novel-settings`);
  console.log('         ', `${API_BASE_URL}/api/volumes`);
  console.log('         ', `${API_BASE_URL}/api/image-library`);
  console.log('         ', `${API_BASE_URL}/api/audio-library`);
  console.log('         ', `${API_BASE_URL}/api/mailbox`);
  console.log('         ', `${API_BASE_URL}/api/gallery`);
}

// Run
migrate().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});