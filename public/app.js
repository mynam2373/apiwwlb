import { Folder, FileAudio, FileImage, FileText, Mail, Settings, BookOpen, Trash2, Edit2, Upload, Check, X, KeyRound, Volume2, Layers, Save, ChevronDown, ChevronUp } from './icons.js';

const API_BASE = '/api';

function createApp() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="flex h-screen w-screen overflow-hidden bg-black text-zinc-100 selection:bg-amber-500 selection:text-black">
      <!-- Left Sidebar -->
      <aside id="sidebar" class="flex w-64 flex-col border-r border-zinc-800 bg-zinc-950">
        <div class="flex h-16 items-center gap-3 border-b border-zinc-800 px-6">
          <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-600">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/></svg>
          </div>
          <span class="text-sm font-black uppercase tracking-wider">apiwwlb Admin</span>
        </div>

        <nav class="flex-1 space-y-1 p-4 overflow-y-auto">
          <button data-tab="audio" class="tab-btn flex w-full items-center gap-3 rounded-lg px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors bg-zinc-800 text-amber-400">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h8a1 1 0 011 1v4a1 1 0 01-1 1h-1.586"/></svg>
            <span>Archivos de Audio <span id="audio-count" class="ml-2 px-2 py-0.5 text-[10px] font-mono bg-zinc-800 rounded">0</span></span>
          </button>
          <button data-tab="images" class="tab-btn flex w-full items-center gap-3 rounded-lg px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
            <span>Archivos de Imagen <span id="image-count" class="ml-2 px-2 py-0.5 text-[10px] font-mono bg-zinc-800 rounded">0</span></span>
          </button>
          <button data-tab="text" class="tab-btn flex w-full items-center gap-3 rounded-lg px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            <span>Archivos de Texto <span id="text-count" class="ml-2 px-2 py-0.5 text-[10px] font-mono bg-zinc-800 rounded">0</span></span>
          </button>
          <button data-tab="mailbox" class="tab-btn flex w-full items-center gap-3 rounded-lg px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
            <span>Buzón / Server Actions <span id="mailbox-count" class="ml-2 px-2 py-0.5 text-[10px] font-mono bg-zinc-800 rounded">0</span></span>
          </button>
          <button data-tab="volumes" class="tab-btn flex w-full items-center gap-3 rounded-lg px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
            <span>Volúmenes <span id="volumes-count" class="ml-2 px-2 py-0.5 text-[10px] font-mono bg-zinc-800 rounded">0</span></span>
          </button>
          <button data-tab="fragments" class="tab-btn flex w-full items-center gap-3 rounded-lg px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2  2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"/></svg>
            <span>Fragmentos <span id="fragments-count" class="ml-2 px-2 py-0.5 text-[10px] font-mono bg-zinc-800 rounded">0</span></span>
          </button>
        </nav>
      </aside>

      <!-- Main Content Area -->
      <main class="flex flex-1 flex-col overflow-hidden bg-black">
        <header class="flex h-16 items-center justify-between border-b border-zinc-800 px-8 bg-zinc-950">
          <h2 id="page-title" class="text-sm font-black uppercase tracking-widest text-zinc-300">Gestión de Audio</h2>

          <div class="flex items-center gap-4">
            <label class="flex cursor-pointer items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-amber-500">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
              Subir Archivo
              <input type="file" id="file-upload" class="hidden" />
            </label>
          </div>
        </header>

        <div class="flex-1 overflow-y-auto p-8">
          <!-- AUDIO TAB -->
          <div id="tab-audio" class="tab-content space-y-6">
            <p class="text-xs text-zinc-400">Audios precargados o subidos. Puedes renombrarlos (manteniendo su ID interno) y asignar su clasificación de reproducción (fondo, on-click, o poema que silencia otros audios).</p>
            <div id="audio-grid" class="grid grid-cols-1 gap-4 lg:grid-cols-2"></div>
          </div>

          <!-- IMAGES TAB -->
          <div id="tab-images" class="tab-content hidden space-y-6">
            <p class="text-xs text-zinc-400">Imágenes precargadas o subidas. Puedes renombrarlas y utilizar sus IDs en la novela.</p>
            <div id="image-grid" class="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4"></div>
          </div>

          <!-- TEXT TAB -->
          <div id="tab-text" class="tab-content hidden space-y-6">
            <p class="text-xs text-zinc-400">Archivos de texto cargados en el servidor.</p>
            <div id="text-list" class="space-y-3"></div>
          </div>

          <!-- MAILBOX TAB -->
          <div id="tab-mailbox" class="tab-content hidden space-y-6">
            <p class="text-xs text-zinc-400">Mensajes del buzón y panel de respuestas (Server Actions).</p>
            <div id="mailbox-list" class="space-y-4"></div>
          </div>

          <!-- VOLUMES TAB -->
          <div id="tab-volumes" class="tab-content hidden space-y-6">
            <p class="text-xs text-zinc-400">Volúmenes de la novela.</p>
            <div id="volumes-grid" class="grid grid-cols-1 gap-4 sm:grid-cols-2"></div>
          </div>

          <!-- FRAGMENTS TAB -->
          <div id="tab-fragments" class="tab-content hidden space-y-6">
            <p class="text-xs text-zinc-400">Fragmentos coleccionables.</p>
            <div id="fragments-list" class="space-y-4"></div>
          </div>
        </div>
      </main>
    </div>

    <!-- Modal for renaming -->
    <div id="rename-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-black/50">
      <div class="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
        <h3 class="text-lg font-bold">Renombrar Archivo</h3>
        <p id="rename-current-name" class="text-xs text-zinc-400"></p>
        <input type="text" id="rename-input" class="w-full rounded border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100" />
        <input type="hidden" id="rename-id" />
        <div class="flex gap-2 justify-end">
          <button id="rename-cancel" class="rounded border border-zinc-800 px-4 py-2 text-sm text-zinc-400 hover:bg-zinc-800">Cancelar</button>
          <button id="rename-save" class="rounded bg-amber-600 px-4 py-2 text-sm font-bold text-white hover:bg-amber-500">Guardar</button>
        </div>
      </div>
    </div>

    <!-- Modal for audio metadata -->
    <div id="audio-meta-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-black/50 overflow-y-auto">
      <div class="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-bold">Clasificación de Audio</h3>
          <button id="audio-meta-close" class="text-zinc-400 hover:text-zinc-100">×</button>
        </div>
        <input type="hidden" id="audio-meta-file-id" />
        <div class="space-y-4">
          <div>
            <label class="block text-[10px] uppercase font-bold text-zinc-400">Nombre Descriptivo</label>
            <input type="text" id="audio-meta-nombre" class="mt-1 w-full rounded border border-zinc-700 bg-black px-3 py-2 text-sm text-zinc-100" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[10px] uppercase font-bold text-zinc-400">Tipo</label>
              <select id="audio-meta-tipo" class="mt-1 w-full rounded border border-zinc-700 bg-black px-3 py-2 text-sm text-zinc-100">
                <option value="musica">Música</option>
                <option value="efecto">Efecto</option>
              </select>
            </div>
            <div>
              <label class="block text-[10px] uppercase font-bold text-zinc-400">Volumen (<span id="audio-meta-volumen-value">100</span>%)</label>
              <input type="range" id="audio-meta-volumen" min="0" max="100" value="100" class="mt-2 w-full accent-amber-500" />
            </div>
          </div>
          <div>
            <label class="block text-[10px] uppercase font-bold text-zinc-400 mb-1">Eventos Asignados</label>
            <div id="audio-meta-eventos" class="space-y-1.5 max-h-48 overflow-y-auto"></div>
          </div>
        </div>
        <div class="flex gap-2 justify-end pt-2">
          <button id="audio-meta-cancel" class="rounded border border-zinc-700 px-4 py-2 text-sm text-zinc-400 hover:bg-zinc-800">Cancelar</button>
          <button id="audio-meta-save" class="rounded bg-amber-600 px-4 py-2 text-sm font-bold text-white hover:bg-amber-500">Guardar Clasificación</button>
        </div>
      </div>
    </div>
  `;

  // Initialize state
  let currentTab = 'audio';
  let data = { items: [], gallery: { images: [], audio: [] }, mailbox: [], volumes: [], fragments: [] };
  let editingRenameId = null;
  let editingAudioMetaId = null;

  // Audio events configuration
  const AUDIO_EVENTS = [
    { id: 'musicaFondoGeneral', label: 'Música de Fondo General (Música)' },
    { id: 'ambienteModoAlternativo', label: 'Ambiente Modo Alternativo (Música)' },
    { id: 'recogerFragmento', label: 'Recoger Fragmento (Efecto en Clic)' },
    { id: 'completarLocket', label: 'Completar Locket' },
    { id: 'latidoAlternativo', label: 'Latido Alternativo' },
    { id: 'clicAlternativo', label: 'Clic Alternativo (Efecto)' },
  ];

  // DOM elements
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  const fileUpload = document.getElementById('file-upload');
  const renameModal = document.getElementById('rename-modal');
  const renameInput = document.getElementById('rename-input');
  const renameId = document.getElementById('rename-id');
  const renameCurrentName = document.getElementById('rename-current-name');
  const renameCancel = document.getElementById('rename-cancel');
  const renameSave = document.getElementById('rename-save');
  const audioMetaModal = document.getElementById('audio-meta-modal');
  const audioMetaFileId = document.getElementById('audio-meta-file-id');
  const audioMetaNombre = document.getElementById('audio-meta-nombre');
  const audioMetaTipo = document.getElementById('audio-meta-tipo');
  const audioMetaVolumen = document.getElementById('audio-meta-volumen');
  const audioMetaVolumenValue = document.getElementById('audio-meta-volumen-value');
  const audioMetaEventos = document.getElementById('audio-meta-eventos');
  const audioMetaClose = document.getElementById('audio-meta-close');
  const audioMetaCancel = document.getElementById('audio-meta-cancel');
  const audioMetaSave = document.getElementById('audio-meta-save');

  // Initialize audio events checkboxes
  AUDIO_EVENTS.forEach(ev => {
    const label = document.createElement('label');
    label.className = 'flex items-center gap-2 text-xs text-zinc-300';
    label.innerHTML = `
      <input type="checkbox" value="${ev.id}" class="accent-amber-600 rounded" />
      ${ev.label}
    `;
    audioMetaEventos.appendChild(label);
  });

  // Tab switching
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  function switchTab(tab) {
    currentTab = tab;
    tabButtons.forEach(btn => {
      if (btn.dataset.tab === tab) {
        btn.classList.remove('text-zinc-400', 'hover:bg-zinc-900', 'hover:text-zinc-200');
        btn.classList.add('bg-zinc-800', 'text-amber-400');
      } else {
        btn.classList.add('text-zinc-400', 'hover:bg-zinc-900', 'hover:text-zinc-200');
        btn.classList.remove('bg-zinc-800', 'text-amber-400');
      }
    });
    tabContents.forEach(content => {
      if (content.id === `tab-${tab}`) {
        content.classList.remove('hidden');
      } else {
        content.classList.add('hidden');
      }
    });
    updatePageTitle(tab);
  }

  function updatePageTitle(tab) {
    const titles = {
      audio: 'Gestión de Audio',
      images: 'Gestión de Imágenes',
      text: 'Gestión de Textos',
      mailbox: 'Buzón y Respuestas (Server Actions)',
      volumes: 'Volúmenes de la Novela',
      fragments: 'Fragmentos Coleccionables',
    };
    document.getElementById('page-title').textContent = titles[tab] || '';
  }

  // File upload
  fileUpload.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    let type = 'text';
    if (file.type.startsWith('image/')) type = 'image';
    if (file.type.startsWith('audio/')) type = 'audio';

    const endpoint = type === 'image' ? 'images' : type === 'audio' ? 'audio' : 'text';

    try {
      const res = await fetch(`${API_BASE}/${endpoint}?filename=${encodeURIComponent(file.name)}`, {
        method: 'POST',
        headers: { 'Content-Type': file.type },
        body: file,
      });
      if (!res.ok) throw new Error('Error al subir archivo');
      fileUpload.value = '';
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  });

  // Rename modal
  renameCancel.addEventListener('click', () => closeRenameModal());
  renameModal.addEventListener('click', (e) => { if (e.target === renameModal) closeRenameModal(); });
  renameSave.addEventListener('click', async () => {
    const id = renameId.value;
    const name = renameInput.value.trim();
    if (!name) return;
    try {
      const res = await fetch(`${API_BASE}/items/${id}/name`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) throw new Error('Error al renombrar');
      closeRenameModal();
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  });

  function openRenameModal(id, currentName) {
    editingRenameId = id;
    renameId.value = id;
    renameInput.value = currentName;
    renameCurrentName.textContent = `ID: ${id} • Nombre actual: ${currentName}`;
    renameModal.classList.remove('hidden');
    renameModal.classList.add('flex');
    renameInput.focus();
  }

  function closeRenameModal() {
    editingRenameId = null;
    renameModal.classList.add('hidden');
    renameModal.classList.remove('flex');
  }

  // Audio metadata modal
  audioMetaVolumen.addEventListener('input', () => {
    audioMetaVolumenValue.textContent = audioMetaVolumen.value;
  });

  audioMetaClose.addEventListener('click', closeAudioMetaModal);
  audioMetaCancel.addEventListener('click', closeAudioMetaModal);
  audioMetaModal.addEventListener('click', (e) => { if (e.target === audioMetaModal) closeAudioMetaModal(); });
  audioMetaSave.addEventListener('click', async () => {
    const fileId = audioMetaFileId.value;
    const nombre = audioMetaNombre.value.trim();
    if (!nombre) { alert('El nombre descriptivo es obligatorio.'); return; }
    const tipo = audioMetaTipo.value;
    const volumen = parseInt(audioMetaVolumen.value, 10);
    const eventos = Array.from(audioMetaEventos.querySelectorAll('input:checked')).map(cb => cb.value);
    if (eventos.length === 0) { alert('Selecciona al menos un evento.'); return; }

    try {
      const res = await fetch(`${API_BASE}/audio-library`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, tipo, eventos, volumen, fileId }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Error al guardar clasificación');
      }
      closeAudioMetaModal();
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  });

  function openAudioMetaModal(fileId) {
    editingAudioMetaId = fileId;
    audioMetaFileId.value = fileId;
    audioMetaNombre.value = '';
    audioMetaTipo.value = 'musica';
    audioMetaVolumen.value = '100';
    audioMetaVolumenValue.textContent = '100';
    audioMetaEventos.querySelectorAll('input').forEach(cb => cb.checked = false);
    audioMetaModal.classList.remove('hidden');
    audioMetaModal.classList.add('flex');
    audioMetaNombre.focus();
  }

  function closeAudioMetaModal() {
    editingAudioMetaId = null;
    audioMetaModal.classList.add('hidden');
    audioMetaModal.classList.remove('flex');
  }

  // Load all data
  async function loadData() {
    try {
      const [itemsRes, galleryRes, mailboxRes, volumesRes, fragmentsRes, audioLibRes, imageLibRes] = await Promise.all([
        fetch(`${API_BASE}/items`),
        fetch(`${API_BASE}/gallery`),
        fetch(`${API_BASE}/mailbox`),
        fetch(`${API_BASE}/volumes`),
        fetch(`${API_BASE}/fragments`),
        fetch(`${API_BASE}/audio-library`),
        fetch(`${API_BASE}/image-library`),
      ]);

      const items = await itemsRes.json();
      const gallery = await galleryRes.json();
      const mailbox = await mailboxRes.json();
      const volumes = await volumesRes.json();
      const fragments = await fragmentsRes.json();
      const audioLib = await audioLibRes.json();
      const imageLib = await imageLibRes.json();

      data = {
        items: items.items || [],
        gallery: gallery || { images: [], audio: [] },
        mailbox: mailbox.submissions || [],
        volumes: volumes.volumes || [],
        fragments: fragments.fragments || [],
        audioLibrary: audioLib.tracks || [],
        imageLibrary: imageLib.images || [],
      };

      renderAll();
      updateCounts();
    } catch (err) {
      console.error('Error loading data:', err);
    }
  }

  function updateCounts() {
    const audioItems = data.items.filter(i => i.type === 'audio').length;
    const imageItems = data.items.filter(i => i.type === 'image').length;
    const textItems = data.items.filter(i => i.type === 'text').length;

    document.getElementById('audio-count').textContent = audioItems;
    document.getElementById('image-count').textContent = imageItems;
    document.getElementById('text-count').textContent = textItems;
    document.getElementById('mailbox-count').textContent = data.mailbox.length;
    document.getElementById('volumes-count').textContent = data.volumes.length;
    document.getElementById('fragments-count').textContent = data.fragments.length;
  }

  function renderAll() {
    renderAudio();
    renderImages();
    renderText();
    renderMailbox();
    renderVolumes();
    renderFragments();
  }

  // Render audio items
  function renderAudio() {
    const audioItems = data.items.filter(i => i.type === 'audio');
    const container = document.getElementById('audio-grid');
    container.innerHTML = '';

    audioItems.forEach(audio => {
      const trackMeta = (data.gallery?.audio || []).find(a => a.id === audio.id) || {};
      const audioTrackMeta = data.audioLibrary.find(t => t.fileId === audio.id) || {};

      const card = document.createElement('div');
      card.className = 'rounded-xl border border-zinc-800 bg-zinc-950 p-5 space-y-4';
      card.innerHTML = `
        <div class="flex items-start justify-between gap-4">
          <div>
            <div class="flex items-center gap-2">
              <svg class="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h8a1 1 0 011 1v4a1 1 0 01-1 1h-1.586"/></svg>
              <h3 class="font-bold text-sm text-zinc-100">${escapeHtml(audio.name)}</h3>
            </div>
            <span class="mt-1 inline-block rounded bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-zinc-500">ID: ${audio.id}</span>
          </div>
          <div class="flex items-center gap-1">
            <button class="rename-btn rounded p-2 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100" data-id="${audio.id}" data-name="${escapeHtml(audio.name)}" title="Renombrar Archivo">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
            </button>
            <button class="delete-btn rounded p-2 text-red-400 hover:bg-zinc-900 hover:text-red-300" data-id="${audio.id}" title="Eliminar">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
            <button class="audio-meta-btn rounded p-2 text-amber-500 hover:bg-zinc-900 hover:text-amber-400" data-id="${audio.id}" title="Clasificar Audio">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>
            </button>
          </div>
        </div>

        <audio controls class="w-full h-8 mt-2">
          <source src="${API_BASE}/items/${audio.id}" type="${audio.mimeType}" />
          Tu navegador no soporta audio.
        </audio>

        <div class="border-t border-zinc-900 pt-3 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Clasificación de Audio:</span>
            <button class="audio-meta-btn text-xs text-amber-500 hover:underline font-bold" data-id="${audio.id}">+ Asignar Rol / Clasificar</button>
          </div>

          ${audioTrackMeta.nombre ? `
            <div class="rounded-lg border border-zinc-800 bg-zinc-900 p-3 space-y-2 text-xs">
              <div class="flex items-center justify-between">
                <span class="font-bold text-zinc-200">${escapeHtml(audioTrackMeta.nombre)}</span>
                <span class="px-2 py-0.5 rounded text-[10px] font-bold ${audioTrackMeta.tipo === 'musica' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}">${audioTrackMeta.tipo}</span>
              </div>
              <div class="flex flex-wrap gap-1">
                ${(audioTrackMeta.eventos || []).map(ev => `<span class="px-2 py-0.5 rounded bg-zinc-800 text-[10px] text-zinc-300">${escapeHtml(ev)}</span>`).join('')}
              </div>
              <div class="flex items-center gap-2 text-zinc-400">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h8a1 1 0 011 1v4a1 1 0 01-1 1h-1.586"/></svg>
                <span>Volumen: ${audioTrackMeta.volumen}%</span>
              </div>
            </div>
          ` : ''}
        </div>
      `;
      container.appendChild(card);
    });

    // Attach event listeners
    container.querySelectorAll('.rename-btn').forEach(btn => {
      btn.addEventListener('click', () => openRenameModal(btn.dataset.id, btn.dataset.name));
    });
    container.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', () => handleDelete(btn.dataset.id));
    });
    container.querySelectorAll('.audio-meta-btn').forEach(btn => {
      btn.addEventListener('click', () => openAudioMetaModal(btn.dataset.id));
    });
  }

  // Render images
  function renderImages() {
    const imageItems = data.items.filter(i => i.type === 'image');
    const container = document.getElementById('image-grid');
    container.innerHTML = '';

    imageItems.forEach(image => {
      const card = document.createElement('div');
      card.className = 'group relative rounded-xl border border-zinc-800 bg-zinc-950 p-3 space-y-3';
      card.innerHTML = `
        <div class="aspect-square relative overflow-hidden rounded-lg bg-zinc-900 border border-zinc-800">
          <img src="${API_BASE}/items/${image.id}" alt="${escapeHtml(image.name)}" class="h-full w-full object-cover" />
        </div>
        <div>
          <p class="font-bold text-xs text-zinc-200 truncate">${escapeHtml(image.name)}</p>
          <span class="font-mono text-[9px] text-zinc-500 truncate block">ID: ${image.id}</span>
        </div>
        <div class="flex items-center justify-between border-t border-zinc-900 pt-2">
          <button class="rename-btn text-[10px] text-zinc-400 hover:text-zinc-100" data-id="${image.id}" data-name="${escapeHtml(image.name)}">Renombrar</button>
          <button class="delete-btn text-[10px] text-red-400 hover:text-red-300" data-id="${image.id}">Eliminar</button>
        </div>
      `;
      container.appendChild(card);
    });

    container.querySelectorAll('.rename-btn').forEach(btn => {
      btn.addEventListener('click', () => openRenameModal(btn.dataset.id, btn.dataset.name));
    });
    container.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', () => handleDelete(btn.dataset.id));
    });
  }

  // Render text
  function renderText() {
    const textItems = data.items.filter(i => i.type === 'text');
    const container = document.getElementById('text-list');
    container.innerHTML = '';

    textItems.forEach(text => {
      const div = document.createElement('div');
      div.className = 'flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-4';
      div.innerHTML = `
        <div>
          <h4 class="font-bold text-sm text-zinc-100">${escapeHtml(text.name)}</h4>
          <span class="font-mono text-[10px] text-zinc-500">ID: ${text.id}</span>
        </div>
        <button class="delete-btn rounded border border-zinc-800 p-2 text-red-400 hover:bg-zinc-900" data-id="${text.id}" title="Eliminar">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
        </button>
      `;
      container.appendChild(div);
    });

    container.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', () => handleDelete(btn.dataset.id));
    });
  }

  // Render mailbox
  function renderMailbox() {
    const container = document.getElementById('mailbox-list');
    container.innerHTML = '';

    data.mailbox.forEach(msg => {
      const div = document.createElement('div');
      div.className = 'rounded-xl border border-zinc-800 bg-zinc-950 p-5 space-y-3';
      div.innerHTML = `
        <div class="flex items-center justify-between">
          <h4 class="font-bold text-sm text-amber-400">${escapeHtml(msg.data.author || 'Anónimo')}</h4>
          <span class="text-[10px] text-zinc-500">${new Date(msg.data.submittedAt).toLocaleString()}</span>
        </div>
        <p class="text-xs text-zinc-300 whitespace-pre-line">${escapeHtml(msg.data.message)}</p>
        ${msg.data.attachment ? `
          <div class="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-200">
            <strong>Adjunto:</strong> ${escapeHtml(msg.data.attachment.name)} (${msg.data.attachment.mimeType})
          </div>
        ` : ''}
        ${msg.data.reply ? `
          <div class="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-200">
            <strong>Respuesta:</strong> ${escapeHtml(msg.data.reply)}
          </div>
        ` : ''}
      `;
      container.appendChild(div);
    });
  }

  // Render volumes
  function renderVolumes() {
    const container = document.getElementById('volumes-grid');
    container.innerHTML = '';

    data.volumes.forEach(vol => {
      const div = document.createElement('div');
      div.className = 'rounded-xl border border-zinc-800 bg-zinc-950 p-5 space-y-2';
      div.innerHTML = `
        <span class="text-[10px] font-mono text-amber-500">Volumen ${vol.data.number}</span>
        <h3 class="font-bold text-base text-zinc-100">${escapeHtml(vol.data.title)}</h3>
        <p class="text-xs text-zinc-400 line-clamp-2">${escapeHtml(vol.data.summary || '')}</p>
      `;
      container.appendChild(div);
    });
  }

  // Render fragments
  function renderFragments() {
    const container = document.getElementById('fragments-list');
    container.innerHTML = '';

    data.fragments.forEach(frag => {
      const div = document.createElement('div');
      div.className = 'rounded-xl border border-zinc-800 bg-zinc-950 p-5 flex items-center justify-between';
      div.innerHTML = `
        <div>
          <span class="text-[10px] font-mono text-amber-500">Orden #${frag.data.orden}</span>
          <h4 class="font-bold text-sm text-zinc-100">${escapeHtml(frag.data.titulo || 'Fragmento sin título')}</h4>
        </div>
      `;
      container.appendChild(div);
    });
  }

  async function handleDelete(id) {
    if (!confirm('¿Seguro que deseas eliminar este archivo?')) return;
    try {
      const res = await fetch(`${API_BASE}/items/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Error al eliminar');
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Initial load
  loadData();
}

export { createApp };