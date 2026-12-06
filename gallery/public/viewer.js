(() => {
  const photos = document.getElementById('photo-grid');
  const $ = window.jQuery;
  if (!photos || !$?.fn.lightGallery) return;

  const gallery = $(photos);
  let opener;
  photos.addEventListener('click', event => {
    opener = event.target.closest('.photo-link');
  }, true);

  gallery.on('onAfterClose.lg', () => opener?.focus());
  gallery.lightGallery({
    controls: true,
    loop: false,
    download: true,
    counter: true,
    videojs: true,
    exThumbImage: 'data-thumb',
    preload: 1,
  });
})();
