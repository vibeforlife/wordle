"""Report unique runtime bytes and a gzip estimate (PNG served unchanged)."""
import gzip
from pathlib import Path

raw = compressed = 0
for path in sorted(list(Path('.').glob('*')) + list(Path('licenses').glob('*'))):
    if not path.is_file() or path.name in ['AGENTS.md','README.md'] or path.name.startswith('.'):
        continue
    data = path.read_bytes()
    size = len(data)
    transfer = size if path.suffix == '.png' else len(gzip.compress(data))
    print(path.name, size, transfer)
    raw += size
    compressed += transfer
print('Total',raw,compressed)
