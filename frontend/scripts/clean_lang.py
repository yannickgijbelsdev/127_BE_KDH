import re, glob, os
ROOT = os.path.join(os.path.dirname(__file__), '..', 'src')
files = glob.glob(os.path.join(ROOT, '**', '*.jsx'), recursive=True) + \
        glob.glob(os.path.join(ROOT, '**', '*.js'), recursive=True)
for f in files:
    txt = open(f, encoding='utf-8').read()
    lines = txt.split('\n')
    out = []
    for ln in lines:
        s = ln.strip()
        if 'useLanguage' in ln:
            continue
        if re.match(r"import\s+LanguageToggle\s+from", s):
            continue
        if 'LanguageProvider' in ln and 'import' in ln:
            continue
        if '<LanguageToggle' in ln:
            continue
        if s in ('<LanguageProvider>', '</LanguageProvider>'):
            continue
        out.append(ln)
    new = '\n'.join(out)
    if new != txt:
        open(f, 'w', encoding='utf-8').write(new)
        print('cleaned', os.path.relpath(f, ROOT))
print('done')
