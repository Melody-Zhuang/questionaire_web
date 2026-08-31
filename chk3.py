lines = open('site/data2.js', encoding='utf-8').read().split('\n')
BS = chr(92)
in_str = False; esc = False
d_brace = 0; d_bracket = 0
for ln, line in enumerate(lines, 1):
    for ch in line:
        if in_str:
            if esc: esc = False
            elif ch == BS: esc = True
            elif ch == '"': in_str = False
        else:
            if ch == '"': in_str = True
            elif ch == '{': d_brace += 1
            elif ch == '}': d_brace -= 1
            elif ch == '[': d_bracket += 1
            elif ch == ']': d_bracket -= 1
    if 95 <= ln <= 110:
        print(ln, 'brace=', d_brace, 'bracket=', d_bracket)
print('final', d_brace, d_bracket)
