// Only the home page has the interactive Mac timeline.
(() => {
  const image = document.querySelector('#sample-image');
  if (!image) return;
  const status = document.querySelector('.explanation');
  const views = {
    plans: {
      text: 'The colours bring your calendars together. Blue is for the studio, pink is personal and green is for the team.',
      alt: 'A timeline of meetings, coffee, a photography workshop and an errand in different calendar colours.'
    },
    time: {
      text: 'The design review is happening now. Coffee starts in 45 minutes, and project planning is 2 hours and 15 minutes away.',
      alt: 'The timeline labels the design review Now and counts down 45 minutes to coffee.'
    },
    gap: {
      text: status.textContent,
      alt: image.alt
    }
  };
  const choices = Array.from(document.querySelectorAll('[data-scene]'));
  for (const link of choices) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.scene = link.dataset.scene;
    button.setAttribute('aria-controls', 'sample');
    button.setAttribute('aria-pressed', String(link.dataset.scene === 'gap'));
    button.append(...link.childNodes);
    link.replaceWith(button);
    button.addEventListener('click', () => {
      const view = views[button.dataset.scene];
      if (button.getAttribute('aria-pressed') === 'true') return;
      for (const peer of button.parentElement.children) {
        peer.setAttribute('aria-pressed', String(peer === button));
      }
      image.src = link.href;
      image.alt = view.alt;
      image.closest('a').href = link.href;
      status.textContent = view.text;
      if (image.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        image.animate([{opacity: .48, transform: 'translateY(5px)'}, {opacity: 1, transform: 'translateY(0)'}], {duration: 230, easing: 'ease-out'});
      }
    });
  }

})();

// Both pages use native image links when dialogs or scripts are unavailable.
(() => {
  const photo = document.querySelector('#photo');
  if (!photo?.showModal) return;
  const movie = document.querySelector('#movie');
  const player = movie?.querySelector('video');
  const enlarge = photo.querySelector('img');
  const zoom = photo.querySelector('#zoom');
  const surface = photo.querySelector('.picture-scroll');
  function tour_setZoom(active) {
    zoom.setAttribute('aria-pressed', String(active));
    zoom.textContent = active ? 'Fit image' : 'Zoom in';
    surface.classList.toggle('magnified', active);
    // Skip blank space to the left of the setup panel on small screens.
    const left = active ? Number(surface.dataset.zoomLeft || 0) * surface.scrollWidth : 0;
    surface.scrollTo(left, 0);
    if (active) {
      surface.tabIndex = 0;
      surface.focus({preventScroll:true});
    } else surface.removeAttribute('tabindex');
  }
  zoom.addEventListener('click', () => tour_setZoom(zoom.getAttribute('aria-pressed') !== 'true'));
  for (const dialog of document.querySelectorAll('#movie, #photo')) {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      // The close event is queued. A rapid reopen may already have started playback.
      if (dialog.open) return;
      document.documentElement.classList.remove('viewing');
      if (dialog === movie) player.pause();
    });
  }
  for (const link of document.querySelectorAll('[data-photo], [data-watch]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      document.documentElement.classList.add('viewing');
      if (link.hasAttribute('data-watch')) {
        movie.showModal();
        if (player.ended) player.currentTime = 0;
        // Native controls remain available if the browser requires another tap.
        player.play().catch(() => {});
      } else {
        enlarge.src = link.href;
        enlarge.alt = link.querySelector('img').alt.replace(/^Enlarge the /, '');
        tour_setZoom(false);
        photo.showModal();
      }
    });
  }
})();
