#!/bin/bash
# 用 headless Chrome 渲染 17 张地图场景到 assets/maps/<编号>.jpg（在仓库根目录运行）
set -e
mkdir -p assets/maps
node -e "eval(require('fs').readFileSync('js/data.js','utf8')+';global.DATA=DATA');DATA.maps.forEach(m=>console.log(m.id+' '+m.name))" | while read id name; do
  google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars --user-data-dir=/tmp/scene-chrome --virtual-time-budget=3000 \
    --window-size=1280,1280 --screenshot=/tmp/scene_$id.png "file://$PWD/tools/scenes/painter.html#$name" 2>/dev/null
  python3 -c "from PIL import Image; Image.open('/tmp/scene_$id.png').convert('RGB').save('assets/maps/$id.jpg', quality=84)"
  echo "$id $name"
done
