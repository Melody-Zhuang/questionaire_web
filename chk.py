lines = open('site/data2.js', encoding='utf-8').read().split('\n')
depth = 0
in_str = False
esc = False
BS = chr(92)
for ln, line in enumerate(lines, 1):
    for ch in line:
        if in_str:
            if esc:
                esc = False
            elif ch == BS:
                esc = True
            elif ch == '"':
                in_str = False
        else:
            if ch == '"':
                in_str = True
            elif ch in '[{':
                depth += 1
            elif ch in ']}':
                depth -= 1
    if depth < 0:
        print('NEGATIVE at line', ln, ':', line[:100])
        break
print('final depth', depth)
for i in range(100, 107):
    print(i + 1, lines[i][-60:])
