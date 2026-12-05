"""Kept for old habits: does the same as tools/build.py (which also stamps the ?v= versions)."""
import runpy, pathlib
runpy.run_path(str(pathlib.Path(__file__).with_name("build.py")), run_name="__main__")
