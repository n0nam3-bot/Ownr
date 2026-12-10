# GitHub ZIP Import Workflow

The initial workflow file is `.github/workflows/import-zip.yml` and must be installed separately before the bootstrap ZIP is uploaded to the otherwise-empty repository.

## First-time installation

1. Open `https://github.com/n0nam3-bot/Ownr`.
2. Choose **Add file → Create new file**.
3. Set the filename to `.github/workflows/import-zip.yml`.
4. Paste the separately supplied workflow file contents and commit to `main`.
5. Upload the bootstrap ZIP to the repository root. The importer accepts a root-level bootstrap ZIP and the archive creates `uploads/.gitkeep` for future updates.
6. Check the Actions tab for **Import Ownr ZIP uploads**. The workflow validates and extracts the archive, preserves `uploads/.gitkeep` and skips other upload-inbox, workflow, and protected paths, applies approved `OWNR_DELETE.txt` entries, removes the uploaded archive, and commits extracted files.

## Security controls

- Reject absolute paths, parent traversal, and symlinks.
- Skip `.git`, `node_modules`, `.next`, all uploaded ZIPs, and workflow paths; preserve only `uploads/.gitkeep`.
- Maximum 5,000 archive entries and 250 MB uncompressed per batch.
- Apply explicit path deletions only through `OWNR_DELETE.txt`; the `.github` configuration tree and `uploads/` inbox are protected from deletion.
- Uploaded ZIPs are removed after successful processing.
- Workflow changes must be installed separately, never as ordinary ZIP updates.

## Ordinary update packages

After the importer is established, ordinary ZIP packages must be uploaded under `uploads/`, be delta-only, and contain repository-relative paths at archive root. Do not wrap the project in an extra top-level directory. Do not include `.github/workflows/` or a previous uploaded ZIP.
