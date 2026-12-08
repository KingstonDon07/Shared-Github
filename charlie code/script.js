const scene = document.querySelector("#scene");
const plane = document.querySelector(".fragment-plane");
const numberInput = document.querySelector("#number-input");
const codeError = document.querySelector("#code-error");
const pageHeader = document.querySelector("header");
const mainContent = document.querySelector("main");
const pageFreeze = document.querySelector("#page-freeze");
const backgroundToggle = document.querySelector("#background-toggle");
const backgroundDialogue = document.querySelector("#background-dialogue");
const backgroundMessage = document.querySelector("#background-message");
const backgroundMessageText = document.querySelector("#background-message-text");
const talkingCharacter = document.querySelector("#talking-character");
const lightSwitchAudio = document.querySelector("#light-switch-audio");
lightSwitchAudio.volume = 0.3;
if (window.location.protocol === "file:") {
  lightSwitchAudio.src = window.lightSwitchAudioData;
}
const planeWidth = 379;
const planeHeight = 426;
const fragmentScale = 0.5;
const pieces = {
  "back-wall": { x: 195, y: 197.5, angle: 55, scale: 0.32, zIndex: 3 },
  ceiling: { x: 190, y: 139, angle: 76, scale: 0.36, zIndex: 1 },
  "left-wall": { x: 112.5, y: 207.5, angle: -35, scale: 0.32, zIndex: 2 },
  "right-wall": { x: 260, y: 211.5, angle: -23, scale: 0.31, zIndex: 2 },
  floor: { x: 190, y: 267.5, angle: 180, scale: 0.32, zIndex: 4 },
};

let highestZIndex = 4;
let isWarmBackground = false;
let isRaceTransitioning = false;
let messageTypingTimer;
let codeErrorTimer;
let codeErrorTypingTimer;
const frictionPerFrame = 0.96;
const bounceDamping = 0.82;
const minimumSpeed = 0.0001;
const maximumSpeed = 1.5;
const returnDelay = 3000;
const returnDuration = 2200;

numberInput.addEventListener("input", () => {
  const digits = numberInput.value.replace(/[^0-9]/g, "").slice(0, 4);
  if (numberInput.value !== digits) numberInput.value = digits;
});

function hideCodeError() {
  if (codeErrorTimer !== undefined) {
    window.clearTimeout(codeErrorTimer);
    codeErrorTimer = undefined;
  }
  if (codeErrorTypingTimer !== undefined) {
    window.clearTimeout(codeErrorTypingTimer);
    codeErrorTypingTimer = undefined;
  }

  codeError.hidden = true;
  codeError.classList.remove("is-typing", "is-vibrating");
  codeError.textContent = "";
}

function showCodeError() {
  hideCodeError();
  codeError.hidden = false;
  codeError.classList.add("is-vibrating");
  const message = "Incorrect key";

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    codeError.textContent = message;
  } else {
    codeError.classList.add("is-typing");
    let index = 0;
    function typeNextCharacter() {
      index += 1;
      codeError.textContent = message.slice(0, index);

      if (index < message.length) {
        codeErrorTypingTimer = window.setTimeout(typeNextCharacter, 35);
      } else {
        codeErrorTypingTimer = undefined;
        codeError.classList.remove("is-typing");
      }
    }

    typeNextCharacter();
  }

  codeErrorTimer = window.setTimeout(hideCodeError, 2200);
}

function renderBackgroundMessage(message, characterCount) {
  const code = "1962";
  const codeStart = message.indexOf(code);
  if (codeStart < 0 || characterCount <= codeStart) {
    backgroundMessageText.textContent = message.slice(0, characterCount);
    return;
  }

  const fragment = document.createDocumentFragment();
  fragment.append(document.createTextNode(message.slice(0, codeStart)));

  const highlightedCode = document.createElement("mark");
  highlightedCode.textContent = message.slice(codeStart, Math.min(characterCount, codeStart + code.length));
  fragment.append(highlightedCode);

  if (characterCount > codeStart + code.length) {
    fragment.append(document.createTextNode(message.slice(codeStart + code.length, characterCount)));
  }

  backgroundMessageText.replaceChildren(fragment);
}

function freezePageAndOpenRace() {
  if (isRaceTransitioning) return;

  isRaceTransitioning = true;
  hideCodeError();
  numberInput.disabled = true;
  numberInput.blur();
  pageHeader.inert = true;
  mainContent.inert = true;
  pageFreeze.hidden = false;
  document.body.classList.add("is-transitioning");

  if (messageTypingTimer !== undefined) {
    window.clearTimeout(messageTypingTimer);
    messageTypingTimer = undefined;
  }
  for (const piece of Object.values(pieces)) {
    stopFloating(piece);
  }
  lightSwitchAudio.pause();

  window.setTimeout(() => {
    window.location.assign("race.html");
  }, 5000);
}

numberInput.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || isRaceTransitioning) return;

  event.preventDefault();
  if (numberInput.value === "1962") {
    numberInput.setAttribute("aria-invalid", "false");
    hideCodeError();
    freezePageAndOpenRace();
    return;
  }

  numberInput.setAttribute("aria-invalid", "true");
  showCodeError();
});

function showBackgroundMessage() {
  const message = backgroundMessageText.dataset.message;
  backgroundDialogue.hidden = false;
  backgroundMessage.classList.remove("is-forming");
  backgroundMessageText.classList.remove("is-typing");
  talkingCharacter.classList.remove("is-talking");
  backgroundMessageText.textContent = "";

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    renderBackgroundMessage(message, message.length);
    return;
  }

  void backgroundMessage.offsetWidth;
  backgroundMessage.classList.add("is-forming");
  backgroundMessageText.classList.add("is-typing");
  talkingCharacter.classList.add("is-talking");

  let index = 0;
  function typeNextCharacter() {
    index += 1;
    renderBackgroundMessage(message, index);

    if (index < message.length) {
      const lastCharacter = message[index - 1];
      const isEndOfNumber =
        /[0-9]/.test(lastCharacter) && !/[0-9]/.test(message[index]);
      const pause = lastCharacter === "!" || lastCharacter === "." || isEndOfNumber ? 450 : 28;
      if (pause > 28) {
        talkingCharacter.classList.remove("is-talking");
        messageTypingTimer = window.setTimeout(() => {
          talkingCharacter.classList.add("is-talking");
          typeNextCharacter();
        }, pause);
      } else {
        messageTypingTimer = window.setTimeout(typeNextCharacter, pause);
      }
    } else {
      messageTypingTimer = undefined;
      backgroundMessageText.classList.remove("is-typing");
      talkingCharacter.classList.remove("is-talking");
    }
  }

  typeNextCharacter();
}

function hideBackgroundMessage() {
  if (messageTypingTimer !== undefined) {
    window.clearTimeout(messageTypingTimer);
    messageTypingTimer = undefined;
  }

  backgroundDialogue.hidden = true;
  backgroundMessage.classList.remove("is-forming");
  backgroundMessageText.classList.remove("is-typing");
  talkingCharacter.classList.remove("is-talking");
  backgroundMessageText.textContent = "";
}

function toggleBackground() {
  isWarmBackground = !isWarmBackground;
  document.body.style.backgroundColor = isWarmBackground ? "#ffcf8f" : "#000000";
  backgroundToggle.setAttribute("aria-pressed", String(isWarmBackground));
  if (isWarmBackground) showBackgroundMessage();
  else hideBackgroundMessage();
  lightSwitchAudio.currentTime = 2;
  lightSwitchAudio.play().catch((error) => {
    console.error("Unable to play lightswitch.mp3:", error);
  });
}

backgroundToggle.addEventListener("click", (event) => {
  if (event.detail === 0) toggleBackground();
});

function resizePlane() {
  const scale = scene.clientWidth / planeWidth;
  plane.style.transform = `scale(${scale})`;
  backgroundToggle.style.width = `${40 / scale}px`;
  backgroundToggle.style.height = `${40 / scale}px`;

  for (const image of document.querySelectorAll(".fragment")) {
    keepInsideViewport(image, pieces[image.dataset.piece]);
  }
}

function getPlanePoint(event) {
  const bounds = scene.getBoundingClientRect();
  const scaleX = bounds.width / planeWidth;
  const scaleY = bounds.height / planeHeight;

  return {
    x: (event.clientX - bounds.left) / scaleX,
    y: (event.clientY - bounds.top) / scaleY,
  };
}

function setPosition(image, piece, x, y) {
  piece.x = x;
  piece.y = y;
  image.style.left = `${x}px`;
  image.style.top = `${y}px`;

  if (piece === pieces.ceiling) {
    backgroundToggle.style.left = `${x}px`;
    backgroundToggle.style.top = `${y}px`;
  }
}

function keepInsideViewport(image, piece) {
  const bounds = image.getBoundingClientRect();
  const scale = scene.getBoundingClientRect().width / planeWidth;
  const viewportWidth = document.documentElement.clientWidth;
  const viewportHeight = document.documentElement.clientHeight;
  const edgeInset = 1;
  const collision = {
    left: false,
    right: false,
    top: false,
    bottom: false,
    oversizedX: false,
    oversizedY: false,
  };
  let x = piece.x;
  let y = piece.y;

  if (bounds.width > viewportWidth - edgeInset * 2) {
    x += (viewportWidth / 2 - (bounds.left + bounds.right) / 2) / scale;
    collision.oversizedX = true;
  } else if (bounds.left < edgeInset) {
    x += (edgeInset - bounds.left) / scale;
    collision.left = true;
  } else if (bounds.right > viewportWidth - edgeInset) {
    x -= (bounds.right - viewportWidth + edgeInset) / scale;
    collision.right = true;
  }

  if (bounds.height > viewportHeight - edgeInset * 2) {
    y += (viewportHeight / 2 - (bounds.top + bounds.bottom) / 2) / scale;
    collision.oversizedY = true;
  } else if (bounds.top < edgeInset) {
    y += (edgeInset - bounds.top) / scale;
    collision.top = true;
  } else if (bounds.bottom > viewportHeight - edgeInset) {
    y -= (bounds.bottom - viewportHeight + edgeInset) / scale;
    collision.bottom = true;
  }

  if (x !== piece.x || y !== piece.y) setPosition(image, piece, x, y);
  return collision;
}

function stopFloating(piece) {
  if (piece.motionFrame !== undefined) {
    window.cancelAnimationFrame(piece.motionFrame);
    piece.motionFrame = undefined;
  }

  if (piece.returnFrame !== undefined) {
    window.cancelAnimationFrame(piece.returnFrame);
    piece.returnFrame = undefined;
  }

  if (piece.returnTimer !== undefined) {
    window.clearTimeout(piece.returnTimer);
    piece.returnTimer = undefined;
  }
}

function returnHome(image, piece) {
  const startX = piece.x;
  const startY = piece.y;
  const startTime = performance.now();

  function move(time) {
    const progress = Math.min((time - startTime) / returnDuration, 1);
    const easedProgress = progress * progress * (3 - 2 * progress);
    const x = startX + (piece.homeX - startX) * easedProgress;
    const y = startY + (piece.homeY - startY) * easedProgress;

    setPosition(image, piece, x, y);
    keepInsideViewport(image, piece);

    if (progress === 1) {
      piece.returnFrame = undefined;
      return;
    }

    piece.returnFrame = window.requestAnimationFrame(move);
  }

  piece.returnFrame = window.requestAnimationFrame(move);
}

function scheduleReturn(image, piece) {
  piece.returnTimer = window.setTimeout(() => {
    piece.returnTimer = undefined;
    stopFloating(piece);
    returnHome(image, piece);
  }, returnDelay);
}

function floatAway(image, piece, velocityX, velocityY) {
  const speed = Math.hypot(velocityX, velocityY);
  if (speed < minimumSpeed) return;

  const speedLimit = Math.min(1, maximumSpeed / speed);
  velocityX *= speedLimit;
  velocityY *= speedLimit;

  let previousTime = performance.now();
  function move(time) {
    const elapsed = Math.min(time - previousTime, 32);
    previousTime = time;

    setPosition(image, piece, piece.x + velocityX * elapsed, piece.y + velocityY * elapsed);
    const collision = keepInsideViewport(image, piece);

    if (collision.oversizedX) velocityX = 0;
    else if (collision.left) velocityX = Math.abs(velocityX) * bounceDamping;
    else if (collision.right) velocityX = -Math.abs(velocityX) * bounceDamping;

    if (collision.oversizedY) velocityY = 0;
    else if (collision.top) velocityY = Math.abs(velocityY) * bounceDamping;
    else if (collision.bottom) velocityY = -Math.abs(velocityY) * bounceDamping;

    const friction = Math.pow(frictionPerFrame, elapsed / (1000 / 60));
    velocityX *= friction;
    velocityY *= friction;

    if (Math.hypot(velocityX, velocityY) < minimumSpeed) {
      piece.motionFrame = undefined;
      return;
    }

    piece.motionFrame = window.requestAnimationFrame(move);
  }

  piece.motionFrame = window.requestAnimationFrame(move);
}

function enableDragging(image, piece) {
  let pointerId = null;
  let pointerTarget = null;
  let offsetX = 0;
  let offsetY = 0;
  let startClientX = 0;
  let startClientY = 0;
  let movedDuringDrag = false;
  let lastPoint = null;
  let lastMoveTime = 0;
  let velocityX = 0;
  let velocityY = 0;

  function startDragging(event) {
    if (event.button !== 0) return;

    pointerTarget = event.currentTarget;
    if (pointerTarget !== backgroundToggle) event.preventDefault();
    stopFloating(piece);
    const point = getPlanePoint(event);
    pointerId = event.pointerId;
    startClientX = event.clientX;
    startClientY = event.clientY;
    movedDuringDrag = false;
    offsetX = point.x - piece.x;
    offsetY = point.y - piece.y;
    lastPoint = point;
    lastMoveTime = event.timeStamp;
    velocityX = 0;
    velocityY = 0;
    image.style.zIndex = `${++highestZIndex}`;
    backgroundToggle.style.zIndex = `${highestZIndex + 1}`;
    image.classList.add("is-dragging");
    pointerTarget.setPointerCapture(pointerId);
  }

  function moveDragging(event) {
    if (event.pointerId !== pointerId) return;

    if (Math.hypot(event.clientX - startClientX, event.clientY - startClientY) > 5) {
      movedDuringDrag = true;
    }

    const point = getPlanePoint(event);
    const elapsed = Math.max(1, event.timeStamp - lastMoveTime);
    velocityX = velocityX * 0.35 + ((point.x - lastPoint.x) / elapsed) * 0.65;
    velocityY = velocityY * 0.35 + ((point.y - lastPoint.y) / elapsed) * 0.65;
    const speed = Math.hypot(velocityX, velocityY);
    if (speed > maximumSpeed) {
      const speedLimit = maximumSpeed / speed;
      velocityX *= speedLimit;
      velocityY *= speedLimit;
    }
    setPosition(image, piece, point.x - offsetX, point.y - offsetY);
    keepInsideViewport(image, piece);
    lastPoint = point;
    lastMoveTime = event.timeStamp;
  }

  function stopDragging(event, releaseMomentum) {
    if (event.pointerId !== pointerId) return;
    const shouldToggleBackground =
      releaseMomentum && pointerTarget === backgroundToggle && !movedDuringDrag;

    if (releaseMomentum) {
      const idleTime = Math.max(0, event.timeStamp - lastMoveTime);
      const releaseFriction = Math.pow(frictionPerFrame, idleTime / (1000 / 60));
      floatAway(image, piece, velocityX * releaseFriction, velocityY * releaseFriction);
      scheduleReturn(image, piece);
    }

    pointerId = null;
    pointerTarget = null;
    image.classList.remove("is-dragging");

    if (shouldToggleBackground) toggleBackground();
  }

  const dragTargets = piece === pieces.ceiling ? [image, backgroundToggle] : [image];
  for (const target of dragTargets) {
    target.addEventListener("pointerdown", startDragging);
    target.addEventListener("pointermove", moveDragging);
    target.addEventListener("pointerup", (event) => stopDragging(event, true));
    target.addEventListener("pointercancel", (event) => stopDragging(event, false));
  }

  image.addEventListener("keydown", (event) => {
    const step = event.shiftKey ? 2 : 10;
    const movement = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }[event.key];

    if (!movement) return;

    event.preventDefault();
    stopFloating(piece);
    setPosition(image, piece, piece.x + movement[0], piece.y + movement[1]);
    keepInsideViewport(image, piece);
    scheduleReturn(image, piece);
  });
}

async function arrangePieces() {
  const images = [...document.querySelectorAll(".fragment")];

  for (const image of images) {
    const piece = pieces[image.dataset.piece];
    await image.decode();

    image.style.width = `${image.naturalWidth * piece.scale * fragmentScale}px`;
    image.style.left = `${piece.x}px`;
    image.style.top = `${piece.y}px`;
    image.style.transform = `translate(-50%, -50%) rotate(${piece.angle}deg)`;
    image.style.zIndex = `${piece.zIndex}`;
    if (piece === pieces.ceiling) {
      backgroundToggle.style.left = `${piece.x}px`;
      backgroundToggle.style.top = `${piece.y}px`;
    }
    enableDragging(image, piece);
  }

  resizePlane();
  for (const image of images) {
    const piece = pieces[image.dataset.piece];
    piece.homeX = piece.x;
    piece.homeY = piece.y;
  }
  window.addEventListener("resize", resizePlane);
}

arrangePieces();
