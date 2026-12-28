const sequencePlayer = document.querySelector('#sequence-video');
const sequenceSource = sequencePlayer.querySelector('source');
const sequenceName = document.querySelector('#sequence-name');
const taskButtons = Array.from(document.querySelectorAll('button[data-task]'));
const previewVideos = Array.from(document.querySelectorAll('.clip video'));
const previewToggle = document.querySelector('#preview-toggle');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let previewsEnabled = !reduceMotion.matches;
let reelVisible = false;

function updatePreviews() {
  previewToggle.textContent = previewsEnabled ? 'Pause previews' : 'Play previews';
  for (const video of previewVideos) {
    if (!previewsEnabled || !reelVisible) {
      video.pause();
      continue;
    }
    if (!video.getAttribute('src')) video.src = video.dataset.src;
    video.play().catch(() => {});
  }
}

previewToggle.hidden = false;
previewToggle.addEventListener('click', () => {
  previewsEnabled = !previewsEnabled;
  updatePreviews();
});
reduceMotion.addEventListener('change', (event) => {
  previewsEnabled = !event.matches;
  updatePreviews();
});
const reelObserver = new IntersectionObserver(([entry]) => {
  reelVisible = entry.isIntersecting;
  updatePreviews();
});
reelObserver.observe(document.querySelector('.task-reel'));
updatePreviews();

function selectTask(task) {
  const chosen = taskButtons.find((button) => button.dataset.task === task);
  if (!chosen) return;
  const title = chosen.textContent;
  const asset = `assets/${task}`;
  if (sequenceSource.getAttribute('src') !== `${asset}.mp4`) {
    sequencePlayer.pause();
    sequencePlayer.poster = `${asset}.webp`;
    sequenceSource.src = `${asset}.mp4`;
    sequencePlayer.load();
  }
  sequenceName.textContent = title;
  sequencePlayer.setAttribute('aria-label', `${title}. Reconstructed mesh on the left and Gaussian RGB rendering on the right.`);
  for (const button of taskButtons) button.setAttribute('aria-pressed', String(button === chosen));
}

for (const control of document.querySelectorAll('[data-task]')) {
  control.addEventListener('click', () => selectTask(control.dataset.task));
}

const supplementaryClips = {
  'segmentation-2d': {
    title: '2D object segmentation',
    caption: 'Object instance masks overlaid on the input camera views, with close-ups of hand–object interactions.',
  },
  'segmentation-3d': {
    title: '3D object segmentation',
    caption: 'Color-coded object instances on reconstructed meshes, shown from three viewpoints.',
  },
  'body-hand-fitting': {
    title: 'SMPL-X body fitting and MANO hand fitting',
    caption: 'Input views on the left, SMPL-X body fits in the middle, and MANO hand fits on the right.',
  },
  egocentric: {
    title: 'Egocentric mesh and Gaussian rendering',
    caption: 'Mesh and Gaussian renderings from the participant’s viewpoint, followed by a comparison of wide-angle and fisheye projections.',
  },
};
const supplementarySwitcher = document.querySelector('#supplementary-switcher');
const supplementaryButtons = Array.from(supplementarySwitcher.querySelectorAll('button'));
const supplementaryPlayer = document.querySelector('#supplementary-player');
const supplementarySource = supplementaryPlayer.querySelector('source');
const supplementaryCaption = document.querySelector('#supplementary-caption');
const supplementaryDownload = document.querySelector('#supplementary-download');

for (const button of supplementaryButtons) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    const id = button.dataset.supplementary;
    const clip = supplementaryClips[id];
    const asset = `assets/supp-${id}`;
    supplementaryPlayer.pause();
    supplementaryPlayer.poster = `${asset}.webp`;
    supplementarySource.src = `${asset}.mp4`;
    supplementaryDownload.href = supplementarySource.src;
    supplementaryPlayer.setAttribute('aria-label', clip.title);
    supplementaryCaption.textContent = clip.caption;
    for (const other of supplementaryButtons) other.setAttribute('aria-pressed', String(other === button));
    supplementaryPlayer.load();
  });
}
supplementarySwitcher.hidden = false;

const figures = {
  main: {
    source: 'assets/comparison.webp',
    alt: 'Input images, reconstructed meshes, and normal-map close-ups from MARS-GS and five baseline methods.',
    caption: 'Mesh and normal comparisons across thin structures, reflective objects, and transparent surfaces.',
  },
  extra: {
    source: 'assets/additional-comparison.webp',
    alt: 'Additional qualitative mesh comparisons and normal-map insets across benchmark scenes.',
    caption: 'Additional surface reconstructions with close-ups of fine details and thin structures.',
  },
  shell: {
    source: 'assets/shell-ablation.webp',
    alt: 'Matched-view meshes and normal maps for reconstructions with and without transparent-shell initialization.',
    caption: 'Transparent-shell initialization recovers more of the glass walls beneath the stoppers.',
  },
};
const figureButtons = Array.from(document.querySelectorAll('[data-comparison]'));
const comparison = document.querySelector('#comparison-image');
const comparisonLink = document.querySelector('#comparison-link');
const comparisonCaption = document.querySelector('#comparison-caption');

for (const button of figureButtons) {
  button.addEventListener('click', () => {
    const figure = figures[button.dataset.comparison];
    comparison.src = figure.source;
    comparison.alt = figure.alt;
    comparisonLink.href = figure.source;
    comparisonCaption.textContent = figure.caption;
    for (const other of figureButtons) other.setAttribute('aria-pressed', String(other === button));
  });
}

const bibtex = document.querySelector('#bibtex');
const copyButton = document.querySelector('#copy-citation');
const copyStatus = document.querySelector('#copy-status');

copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(`${bibtex.textContent.trim()}\n`);
    copyButton.textContent = 'Copied';
    copyStatus.textContent = 'BibTeX copied to clipboard.';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(bibtex);
    copyStatus.textContent = 'BibTeX selected. Use your device’s copy command.';
    bibtex.parentElement.focus();
  }
});
