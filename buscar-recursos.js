(() => {
  const button = document.querySelector('.search-open');
  const dialog = document.querySelector('.resource-search');
  const input = dialog.querySelector('input');
  const status = dialog.querySelector('[role="status"]');
  const results = dialog.querySelector('.resource-results');
  let resources;
  let loading = false;
  const normalize = value => value.toLocaleLowerCase('es').normalize('NFD')
    .replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

  function render() {
    if (!resources) return;
    const words = normalize(input.value).split(' ').filter(Boolean);
    const matches = words.length ? resources.filter(({search}) => words.every(word => search.includes(word))) : [];
    status.textContent = !words.length ? 'Escribe para buscar recursos.'
      : !matches.length ? 'No se encontraron recursos.'
      : matches.length === 1 ? '1 recurso encontrado.' : `${matches.length} recursos encontrados.`;
    results.replaceChildren(...matches.map(({title, section, formats}) => {
      const item = document.createElement('li');
      const heading = document.createElement('strong');
      const location = document.createElement('p');
      heading.textContent = title;
      location.textContent = section;
      item.append(heading, location);
      for (const [label, path] of Object.entries(formats)) {
        const link = document.createElement('a');
        link.href = path;
        link.textContent = label;
        link.setAttribute('aria-label', `${title} · ${label}`);
        item.append(link);
      }
      return item;
    }));
  }

  button.addEventListener('click', async () => {
    dialog.showModal();
    input.focus();
    if (resources || loading) return;
    loading = true;
    status.textContent = 'Cargando recursos…';
    try {
      const response = await fetch('indice-recursos.json');
      if (!response.ok) throw new Error('Índice no disponible');
      resources = (await response.json()).map(resource => ({
        ...resource,
        search: normalize(`${resource.title} ${resource.section} ${resource.keywords}`)
      }));
      render();
    } catch {
      status.textContent = 'El buscador no ha podido cargar los recursos. Cierra y vuelve a abrir para reintentar.';
    } finally {
      loading = false;
    }
  });
  input.addEventListener('input', render);
})();
