# Red House

The published site is <https://chimmichumchum.github.io/Shared-Github/>.

The root page links to both experiences. The site is deployed to GitHub Pages automatically whenever changes are pushed to `main`; the deployment workflow is in `.github/workflows/pages.yml`. If Pages has not been enabled for the repository yet, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source.

Serve the repository over HTTP rather than opening the HTML files directly. The 3D pages use JavaScript modules and load model assets with `fetch`, which browsers block from `file://` URLs.

From the repository root, run:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000/>.
