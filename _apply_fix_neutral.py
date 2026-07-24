import os
base = r"E:\MyGit\scene-ai-pro\packages\main-app"

fixes = [
    ("layouts/default.vue", '            color="neutral"\n', ''),
    ("components/ThemeToggle.vue", '    color="neutral"\n', ''),
    ("pages/scene-manager/index.vue", '              color="neutral"\n', ''),
    ("pages/scene-manager/market.vue",
     "          :color=\"activeCategory === cat ? 'primary' : 'neutral'\"",
     "          :color=\"activeCategory === cat ? 'primary' : 'secondary'\""),
    ("pages/scene-manager/market.vue",
     "                <UBadge :color=\"installedIds.has(tpl.id) ? 'success' : 'neutral'\" variant=\"soft\" size=\"xs\">",
     "                <UBadge :color=\"installedIds.has(tpl.id) ? 'success' : 'gray'\" variant=\"soft\" size=\"xs\">"),
    ("pages/scene-manager/market.vue",
     "            :color=\"installedIds.has(tpl.id) ? 'neutral' : 'primary'\"",
     "            :color=\"installedIds.has(tpl.id) ? 'secondary' : 'primary'\""),
    ("pages/skill-manager/index.vue", '              color="neutral"\n', ''),
    ("pages/system/roles.vue",
     "          <UBadge :color=\"row.isSystem ? 'info' : 'neutral'\" variant=\"soft\" size=\"sm\">",
     "          <UBadge :color=\"row.isSystem ? 'info' : 'gray'\" variant=\"soft\" size=\"sm\">"),
]

for fname, old, new in fixes:
    path = os.path.join(base, fname)
    if not os.path.exists(path):
        print(f"NOT FOUND: {path}")
        continue
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()
    if old not in content:
        print(f"MISS: {fname}: string not found")
        continue
    content = content.replace(old, new)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"FIXED: {fname}")

print("\nDone!")
