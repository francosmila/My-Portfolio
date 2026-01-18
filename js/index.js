'use strict'
// menu cerrar-scroll
const Header = document.getElementById("Header");
let lastScroll = 0;

window.addEventListener("scroll", () => {
  let currentScroll = window.pageYOffset;

  if (currentScroll > lastScroll) {
    
    Header.classList.add("hidden");
  } else {
    
    Header.classList.remove("hidden");
  }
  if (Nav.classList.contains("visible")) {
    Nav.classList.remove("visible")
  }

  lastScroll = currentScroll;
});
// menu abrir/cerrar
const Nav = document.querySelector("#Nav")
const Open = document.querySelector("#Open")
const Close = document.querySelector("#Close")

Open.addEventListener("click", () => {
    Nav.classList.add("visible")
})

Close.addEventListener("click", () => {
    Nav.classList.remove("visible")
})

window.addEventListener("scroll", () => {
    if (Nav.classList.contains("visible")) {

    }
})


// accordion

const plus = document.querySelectorAll('.Accordion_h2-container');
const accordion = document.querySelectorAll('.Accordion-skills');

plus.forEach(function (eachPlus, i) {
  eachPlus.addEventListener('click', function () {
    const isActive = accordion[i].classList.contains('isVisible');

    // close all accordions
    accordion.forEach(function (eachAccor) {
      eachAccor.classList.remove('isVisible');
    });

    // remove open state from all plus icons (.Accordion-plus elements)
    const plusIcons = document.querySelectorAll('.Accordion-plus');
    plusIcons.forEach(function (p) {
      p.classList.remove('isOpen');
    });

    // open the clicked one if it wasn't active
    if (!isActive) {
      accordion[i].classList.add('isVisible');
      // add isOpen to the visual plus element inside the clicked header
      const plusIcon = eachPlus.querySelector('.Accordion-plus');
      if (plusIcon) plusIcon.classList.add('isOpen');
    }
  });
});



// Favorites

let currentElement = null;
let startX = 0, startY = 0;
let offsetX = 0, offsetY = 0;

const draggableItems = document.querySelectorAll('.Favorite-items');

// Use Pointer Events (unifies mouse + touch + pen)
draggableItems.forEach(item => {
  // allow touch interactions to move the element without triggering default gestures
  // (if CSS doesn't already set it). This is safe to set here if CSS omits it.
  if (!item.style.touchAction) item.style.touchAction = 'none';

  item.addEventListener('pointerdown', onPointerDown);

  // Prevent accidental clicks when the item was dragged.
  // We use capture so this runs before other click handlers.
  item.addEventListener('click', (e) => {
    if (item.dataset.dragging === 'true') {
      e.preventDefault();
      e.stopPropagation();
      // reset flag so next genuine click works
      item.dataset.dragging = 'false';
      return;
    }
  }, true);
});

function onPointerDown(e) {
  // only care about primary button / touch
  if (e.isPrimary === false) return;

  e.preventDefault();
  currentElement = e.currentTarget;

  // capture the pointer so we keep receiving events even if pointer leaves the element
  try { currentElement.setPointerCapture && currentElement.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }

  startX = e.clientX;
  startY = e.clientY;

  const rect = currentElement.getBoundingClientRect();
  const parentRect = currentElement.parentElement.getBoundingClientRect();

  offsetX = rect.left - parentRect.left;
  offsetY = rect.top - parentRect.top;

  // mark not-dragging yet
  currentElement.dataset.dragging = 'false';

  // show description while dragging starts (touch devices don't fire dragstart)
  const description = currentElement.querySelector('.img-descrip');
  if (description) description.style.display = 'block';

  // attach global listeners for smooth dragging
  currentElement._pointerMove = onPointerMove;
  currentElement._pointerUp = onPointerUp;
  document.addEventListener('pointermove', currentElement._pointerMove);
  document.addEventListener('pointerup', currentElement._pointerUp);
  document.addEventListener('pointercancel', currentElement._pointerUp);
}

function onPointerMove(e) {
  if (!currentElement) return;

  const dx = e.clientX - startX;
  const dy = e.clientY - startY;

  // if movement exceeds a small threshold, consider it a drag
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
    currentElement.dataset.dragging = 'true';
  }

  let newLeft = offsetX + dx;
  let newTop = offsetY + dy;

  const container = currentElement.parentElement;
  const containerRect = container.getBoundingClientRect();

  const maxX = containerRect.width - currentElement.offsetWidth;
  const maxY = containerRect.height - currentElement.offsetHeight;

  newLeft = Math.max(0, Math.min(newLeft, maxX));
  newTop = Math.max(0, Math.min(newTop, maxY));

  currentElement.style.left = newLeft + 'px';
  currentElement.style.top = newTop + 'px';
}

function onPointerUp(e) {
  if (!currentElement) return;

  // release pointer capture if available
  try { currentElement.releasePointerCapture && currentElement.releasePointerCapture(e.pointerId); } catch (err) { /* noop */ }

  const description = currentElement.querySelector('.img-descrip');
  if (description) {
    // hide description shortly after release so click handlers can be examined first
    setTimeout(() => { description.style.display = 'none'; }, 50);
  }

  // remove listeners
  document.removeEventListener('pointermove', currentElement._pointerMove);
  document.removeEventListener('pointerup', currentElement._pointerUp);
  document.removeEventListener('pointercancel', currentElement._pointerUp);

  currentElement._pointerMove = null;
  currentElement._pointerUp = null;

  // keep the dragging flag briefly to prevent the immediate click from activating links
  const el = currentElement;
  setTimeout(() => {
    if (el) el.dataset.dragging = 'false';
  }, 150);

  // clear current element reference
  currentElement = null;
}