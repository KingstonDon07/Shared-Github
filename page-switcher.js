const startPages = [
  "charlie code/index.html",
  "alexander immigration/index.html",
];

const currentPath = decodeURIComponent(window.location.pathname)
  .replace(/\\/g, "/")
  .toLowerCase();
const currentIndex = startPages.findIndex((path) =>
  currentPath.endsWith(`/${path.toLowerCase()}`)
);

if (currentIndex !== -1) {
  window.setTimeout(() => {
    const repositoryRoot = new URL("../", window.location.href);
    const nextPage = startPages[(currentIndex + 1) % startPages.length];
    window.location.assign(new URL(nextPage, repositoryRoot).href);
  }, 60 * 1000);
}
