"""python -m pixelkit check out     and     python -m pixelkit pack ."""
import sys
if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8'); cmd, a = (sys.argv + ['', ''])[1], sys.argv[2:]
    if cmd == 'check': from .check import check_folder; b = check_folder(a[0] if a else 'out'); print('\n'.join(b) if b else 'ok: palette, hard edges and layer widths'); sys.exit(bool(b))
    elif cmd == 'pack': from .pack import pack; p, n = pack(*(a or ['.'])); print(p, n // 1024, 'KB')
    else: sys.exit(__doc__)
