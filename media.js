export function buildAnimalPhotoCandidates(animal) {
  const list = [];
  if (animal?.imageUrl) list.push(animal.imageUrl);
  if (animal?.fallbackUrl) list.push(animal.fallbackUrl);
  return list;
}

let photoReqSeq = 0;

export function bindAnimalPhoto(imgEl, fallbackEl, animal, { blurred = false } = {}) {
  if (!imgEl) return;

  const reqId = ++photoReqSeq;
  imgEl.hidden = false;

  const candidates = buildAnimalPhotoCandidates(animal);
  let idx = 0;

  imgEl.classList.toggle("is-blurred", Boolean(blurred));
  if (fallbackEl) fallbackEl.hidden = true;

  if (!candidates.length) {
    imgEl.removeAttribute("src");
    imgEl.hidden = true;
    if (fallbackEl) fallbackEl.hidden = false;
    return;
  }

  const tryLoad = () => {
    if (idx >= candidates.length) {
      imgEl.hidden = true;
      if (fallbackEl) fallbackEl.hidden = false;
      return;
    }
    imgEl.src = candidates[idx++];
  };

  imgEl.onload = () => {
    if (reqId !== photoReqSeq) return;
    imgEl.hidden = false;
    if (fallbackEl) fallbackEl.hidden = true;
  };

  imgEl.onerror = () => {
    if (reqId !== photoReqSeq) return;
    tryLoad();
  };

  imgEl.loading = "eager";
  imgEl.decoding = "async";
  imgEl.referrerPolicy = "no-referrer";
  imgEl.alt = blurred ? "Foto hewan dengan buram ringan" : animal?.name || "Foto hewan";

  imgEl.hidden = true;
  tryLoad();

  if (imgEl.complete && imgEl.naturalWidth > 0) {
    imgEl.hidden = false;
    if (fallbackEl) fallbackEl.hidden = true;
  }
}