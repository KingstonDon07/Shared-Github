const raceCharacters = document.querySelector(".race-characters");
let selectedCharacter = null;

function clearSelection() {
  raceCharacters.querySelectorAll(".is-selected").forEach((image) => {
    image.classList.remove("is-selected");
  });
  selectedCharacter = null;
}

raceCharacters.addEventListener("dblclick", (event) => {
  if (event.button !== 0 || !(event.target instanceof Element)) {
    return;
  }

  const image = event.target.closest("[data-character]");
  if (!image || !raceCharacters.contains(image)) {
    return;
  }

  clearSelection();
  selectedCharacter = image.dataset.character;
  raceCharacters
    .querySelectorAll(`[data-character="${selectedCharacter}"]`)
    .forEach((pairedImage) => pairedImage.classList.add("is-selected"));
});

raceCharacters.addEventListener("contextmenu", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  const image = event.target.closest("[data-character]");
  if (image?.dataset.character === selectedCharacter) {
    event.preventDefault();
    clearSelection();
  }
});
