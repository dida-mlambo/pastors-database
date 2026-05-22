# Fix: GitHub still empty / Pages not working

Your repo on GitHub is **still empty** until a push succeeds. Pages cannot work without files on GitHub.

## Option A — Push with a token (recommended)

1. Create a token: https://github.com/settings/tokens/new  
   - Note: `pastors-database push`  
   - Expiration: 90 days  
   - Scope: check **repo**

2. Copy the token (starts with `ghp_`).

3. In Terminal:

```bash
cd /Users/macpro/Projects/pastors-family-crm
git push -u origin main
```

- **Username:** `dida-mlambo`  
- **Password:** paste the **token** (not your GitHub password)

4. Refresh https://github.com/dida-mlambo/pastors-database — you should see folders (`src`, `docs`, `preview`, etc.).

## Option B — Upload only the preview (no git)

If push keeps failing, upload the preview manually:

1. Open https://github.com/dida-mlambo/pastors-database/upload/main  
2. Drag these from your Mac into the browser:
   - `docs/index.html`
   - `docs/.nojekyll`
   - `docs/images/` (both PNG files)
3. Click **Commit changes**
4. **Settings → Pages → Source:** Deploy from a branch → **main** → **/docs** → Save
5. Wait 2 minutes → https://dida-mlambo.github.io/pastors-database/

## Option C — GitHub Desktop

1. Install https://desktop.github.com  
2. **File → Add Local Repository** → choose `pastors-family-crm`  
3. **Publish repository** → `dida-mlambo/pastors-database`  
4. Then enable Pages (Option B step 4).

## After code is on GitHub

**Settings → Pages → Deploy from a branch → main → /docs**

Preview URL: **https://dida-mlambo.github.io/pastors-database/**
