lines = open('site/data2.js', encoding='utf-8').read().split('\n')
BS = chr(92)
for ln, line in enumerate(lines, 1):
    n = 0; esc = False
    for ch in line:
        if esc: esc = False
        elif ch == BS: esc = True
        elif ch == '"': n += 1
    if n % 2 == 1:
        print('odd quotes line', ln, ':', line[:120])
