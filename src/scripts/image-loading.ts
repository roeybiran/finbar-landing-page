const imageLoadedClass = "image-loaded";
const markImageLoaded = (img: HTMLImageElement) => {
  img.classList.add(imageLoadedClass);
};

document.addEventListener("DOMContentLoaded", () => {
  for (const img of document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')) {
    if (img.complete) {
      markImageLoaded(img);
      continue;
    }

    img.addEventListener("load", () => markImageLoaded(img), { once: true });
    img.addEventListener("error", () => markImageLoaded(img), { once: true });
  }
});
