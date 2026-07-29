import re, os, glob

ROOT = os.path.join(os.path.dirname(__file__), '..', 'src')

def read_string_literal(s, i):
    q = s[i]
    if q not in ('"', "'", '`'):
        return None, i
    j = i + 1
    while j < len(s):
        c = s[j]
        if c == '\\':
            j += 2
            continue
        if c == q:
            return s[i:j+1], j + 1
        j += 1
    return None, i

def transform(s):
    out = []
    i = 0
    n = len(s)
    count = 0
    while i < n:
        if s[i] == 't' and (i == 0 or not (s[i-1].isalnum() or s[i-1] == '_')) and i+1 < n and s[i+1] == '(':
            k = i + 2
            while k < n and s[k] in ' \t\n':
                k += 1
            lit1, k2 = read_string_literal(s, k)
            if lit1 is not None:
                m = k2
                while m < n and s[m] in ' \t\n':
                    m += 1
                if m < n and s[m] == ',':
                    m += 1
                    while m < n and s[m] in ' \t\n':
                        m += 1
                    lit2, m2 = read_string_literal(s, m)
                    if lit2 is not None:
                        p = m2
                        while p < n and s[p] in ' \t\n':
                            p += 1
                        if p < n and s[p] == ')':
                            out.append(lit2)
                            i = p + 1
                            count += 1
                            continue
        out.append(s[i])
        i += 1
    return ''.join(out), count

files = glob.glob(os.path.join(ROOT, '**', '*.jsx'), recursive=True) + \
        glob.glob(os.path.join(ROOT, '**', '*.js'), recursive=True)
total = 0
for f in files:
    with open(f, 'r', encoding='utf-8') as fh:
        src = fh.read()
    if 'useLanguage' not in src and "t(" not in src:
        continue
    new, c = transform(src)
    if c > 0:
        with open(f, 'w', encoding='utf-8') as fh:
            fh.write(new)
        total += c
        print(f"{os.path.relpath(f, ROOT)}: {c}")
print("TOTAL", total)
