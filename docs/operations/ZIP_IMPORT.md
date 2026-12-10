# GitHub ZIP Import Workflow

The initial workflow is installed at `.github/workflows/import-zip.yml`. It was installed separately before the Ownr bootstrap and the first bootstrap ZIP import completed successfully on `main`.

## Ordinary update packages

1. Create a delta-only ZIP containing complete changed/new files at their exact repository-relative paths. Do not wrap the paths in an extra top-level directory.
2. Upload the ZIP under `uploads/` through GitHub's web interface.
3. Confirm the `Import Ownr ZIP uploads` GitHub Actions run completes successfully.
4. Verify the importer removed the uploaded ZIP, preserved `uploads/.gitkeep`, committed the extracted files, and did not change protected workflow paths.
5. Compare the new commit's changed-file manifest against `docs/operations/LAST_DELIVERY.json` before proceeding. Treat a recorded base SHA as traceability only, never as an import gate.

Do not upload the whole repository, a previous delivery ZIP, or any `.github/workflows/` files in an ordinary update ZIP. Workflow changes must be installed separately.

## Security controls

- Reject absolute paths, parent traversal, and symlinks.
- Skip `.git`, `node_modules`, `.next`, uploaded ZIPs, and workflow paths; preserve only `uploads/.gitkeep`.
- Maximum 5,000 archive entries and 250 MB uncompressed per batch.
- Apply explicit path deletions only through `OWNR_DELETE.txt`; the `.github` configuration tree and `uploads/` inbox are protected from deletion.
- Uploaded ZIPs are removed after successful processing.

## First-install history

- `.github/workflows/import-zip.yml` was committed separately before the bootstrap.
- The first push-triggered ZIP import succeeded and created the initial Ownr project tree.
- A later manual workflow dispatch ran with no ZIP queued and failed with the workflow's expected "No ZIP files found" guard. This was not a failure of the successful bootstrap extraction.


## Fresh-update and SHA policy

Every ordinary update is a new delta based on the latest available `main` source. A base/source commit SHA is recorded when available for traceability only. A SHA mismatch or unavailable SHA must never block import, require rollback, or cause an older ZIP to be reused. If the exact SHA cannot be resolved, record that limitation in `docs/operations/LAST_DELIVERY.json` and proceed from the best verifiable latest-main files.

The owner confirmed that the corrected bootstrap `r1` archive was the only successful bootstrap extraction; the previously failed archive had been deleted before import.
