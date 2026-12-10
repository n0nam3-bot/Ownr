import importlib.util
import unittest
import tempfile
import zipfile
from pathlib import PurePosixPath
from pathlib import Path

script = Path(__file__).resolve().parents[1] / "scripts" / "import_zip.py"
spec = importlib.util.spec_from_file_location("ownr_import_zip", script)
module = importlib.util.module_from_spec(spec)
assert spec.loader is not None
spec.loader.exec_module(module)


class ImportZipPathTests(unittest.TestCase):
    def test_rejects_parent_traversal(self):
        with self.assertRaises(ValueError):
            module.validate_member("../../outside.txt")

    def test_skips_protected_paths(self):
        self.assertIsNone(module.validate_member("uploads/another.zip"))
        self.assertIsNone(module.validate_member(".git/config"))
        self.assertIsNone(module.validate_member(".github/workflows/deploy.yml"))

    def test_accepts_repository_relative_file(self):
        self.assertEqual(module.validate_member("src/app/page.tsx"), PurePosixPath("src/app/page.tsx"))

    def test_imports_safe_file_and_removes_uploaded_archive(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            root = Path(temp_dir)
            uploads = root / "uploads"
            uploads.mkdir()
            archive = uploads / "update.zip"
            with zipfile.ZipFile(archive, "w") as bundle:
                bundle.writestr("src/example.txt", "verified")
                bundle.writestr("uploads/.gitkeep", "")
                bundle.writestr(".github/workflows/ignored.yml", "ignored")
            old_root, old_uploads, old_manifest = module.ROOT, module.UPLOADS, module.DELETE_MANIFEST
            try:
                module.ROOT, module.UPLOADS = root, uploads
                module.DELETE_MANIFEST = root / "OWNR_DELETE.txt"
                paths = module.extract_archives()
                self.assertIn("src/example.txt", paths)
                self.assertEqual((root / "src/example.txt").read_text(), "verified")
                self.assertTrue((uploads / ".gitkeep").exists())
                self.assertFalse((root / ".github/workflows/ignored.yml").exists())
                self.assertFalse(archive.exists())
            finally:
                module.ROOT, module.UPLOADS, module.DELETE_MANIFEST = old_root, old_uploads, old_manifest


    def test_protects_github_configuration_parent_from_deletion(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            root = Path(temp_dir)
            uploads = root / "uploads"
            uploads.mkdir()
            github_workflow = root / ".github/workflows/import-zip.yml"
            github_workflow.parent.mkdir(parents=True)
            github_workflow.write_text("name: protected", encoding="utf-8")
            archive = uploads / "update.zip"
            with zipfile.ZipFile(archive, "w") as bundle:
                bundle.writestr("src/example.txt", "verified")
            manifest = root / "OWNR_DELETE.txt"
            manifest.write_text(".github\n", encoding="utf-8")
            old_root, old_uploads, old_manifest = module.ROOT, module.UPLOADS, module.DELETE_MANIFEST
            try:
                module.ROOT, module.UPLOADS, module.DELETE_MANIFEST = root, uploads, manifest
                with self.assertRaisesRegex(ValueError, "GitHub configuration is protected"):
                    module.extract_archives()
                self.assertTrue(github_workflow.exists())
            finally:
                module.ROOT, module.UPLOADS, module.DELETE_MANIFEST = old_root, old_uploads, old_manifest

    def test_rejects_zip_slip_archive(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            root = Path(temp_dir)
            uploads = root / "uploads"
            uploads.mkdir()
            archive = uploads / "bad.zip"
            with zipfile.ZipFile(archive, "w") as bundle:
                bundle.writestr("../escape.txt", "unsafe")
            old_root, old_uploads, old_manifest = module.ROOT, module.UPLOADS, module.DELETE_MANIFEST
            try:
                module.ROOT, module.UPLOADS = root, uploads
                module.DELETE_MANIFEST = root / "OWNR_DELETE.txt"
                with self.assertRaises(ValueError):
                    module.extract_archives()
                self.assertFalse((root.parent / "escape.txt").exists())
                self.assertTrue(archive.exists())
            finally:
                module.ROOT, module.UPLOADS, module.DELETE_MANIFEST = old_root, old_uploads, old_manifest


if __name__ == "__main__":
    unittest.main()
