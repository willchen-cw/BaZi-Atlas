# BaZi Atlas

中英双语排盘网站，默认显示简体中文。React、TypeScript 和 Vite 生成静态文件，出生信息和命盘计算都留在浏览器内存中。页面不需要 API 密钥。

## 本地运行

使用 Node.js 22.12 或更高版本。在项目目录运行以下命令。

```sh
npm ci
npm run dev
```

运行 `npm test` 验证历法及海外时间换算。`npm run build` 生成 `dist/`，可用 `npm run preview` 预览构建结果。

## GitHub Pages

[访问 BaZi Atlas](https://willchen-cw.github.io/BaZi-Atlas/)

GitHub Pages 从 `main` 分支的 `/docs` 目录发布。更新源码后，运行 `npm run build:pages` 执行测试、类型检查并重新生成 `docs/`。将源文件与 `docs/` 一起提交并推送到 `main` 即可更新网站。`docs/` 每次构建都会被覆盖。

`scripts/pages.yml` 是备用的 GitHub Actions 工作流模板。如果以后改用 Actions 自动构建，将模板移到 `.github/workflows/pages.yml`，并在 **Settings → Pages** 中将 **Source** 改为 **GitHub Actions**。

## 排盘约定

- 支持公历 1900 至 2100 年。输入出生地当时记录的钟表时间。时区由城市的 IANA 标识及运行浏览器的时区数据库决定。历史资料完整度随地区和年份而异。
- 默认真太阳时，UTC 加每度东经四分钟和 [NOAA 均时差](https://gml.noaa.gov/grad/solcalc/calcdetails.html)。以法定日期所在的日期变更线一侧为准。城市中心与实际出生地点的经度差异可能影响时辰边界。也可改用当地钟表时间或固定 UTC+8。
- 用出生瞬间的 UTC+8 时间与 [lunar-javascript](https://github.com/6tail/lunar-javascript) 节气表比较。南北半球均在立春换年、十二节换月。日时按选定的时钟计算，默认零点换日，可选 23 点换日。整段子时使用同一时干。
- 未知时辰按当地正午估算其他柱和起运时间，省略时柱。五行与阴阳按可见干支等权计数，不含藏干。
- 大运采用阳男阴女顺排、阴男阳女逆排，三天折一年，采用库中按分钟换算的第二种起运方法。展示八步大运的起始年份。

## 城市数据

`public/cities.json` 由 [GeoNames](https://download.geonames.org/export/dump/) 的 `cities15000.zip` 和 `admin1CodesASCII.txt` 提取、精简和排序，依照 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用。已包含构建所需数据。更新时将这两个文件放入同一目录，使用 Python 3 运行 `python scripts/cities.py <数据目录>`。
