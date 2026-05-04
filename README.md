
# Image Optimization Gulp Tasks

 **Gulp + sharp** を使用して、画像の最適化とフォーマット変換を自動化しています。

以下の処理を実行します。

* 元画像の最適化（JPEG / PNG）
* WebP 変換
* AVIF 変換
* SVG 最適化（SVGO）

---

# 必要環境

* Node.js 18 以上推奨
* npm

---

# インストール

clon後に、ルート直下で以下コマンドを打ってnode_modulesをインストールします。

```bash
npm install
```

このタスクで使用している主なパッケージ

* gulp
* sharp
* gulp-svgmin
* through2

---

# ディレクトリ構成

```
project
 ├ src
 │   ├ img
 │   │   ├ sample_jpg.jpg (同じ名前にすると同ファイルとみなされるので注意)
 │   │   ├ sample_png.png (同じ名前にすると同ファイルとみなされるので注意)
 │   │   └ sample_svg.svg (同じ名前にすると同ファイルとみなされるので注意)
 │
 ├ dist
 │   └ assets
 │
 ├ gulpfile.js
 └ package.json
```

| フォルダ        | 説明            |
| ----------- | ------------- |
| src         | 元画像を配置        |
| dist/assets | 最適化後の画像が出力される |

---

# 使い方

## 1. ビルド

すべての画像を最適化して出力します。

```bash
npx gulp build
```


```bash
export PATH=$PATH:./node_modules/.bin
```

実行される処理

1. 元画像の最適化
2. WebP生成
3. AVIF生成
4. SVG最適化

出力例

```
dist/assets/sample.jpg
dist/assets/sample.webp
dist/assets/sample.avif
dist/assets/sample.svg
```

---

# 出力されるフォーマット

| 形式        | 用途               |
| --------- | ---------------- |
| jpg / png | 元フォーマットの最適化版     |
| webp      | モダンブラウザ用軽量画像     |
| avif      | さらに高圧縮な次世代フォーマット |
| svg       | SVGOで最適化         |

---

# 画像圧縮設定

現在の設定

| フォーマット     | 品質 |
| ---------- | -- |
| JPEG / PNG | 85 |
| WebP       | 80 |
| AVIF       | 70 |

※ 品質はgulpfileにて変更可

---

# リサイズ設定

`gulpfile.js` の以下を変更するとリサイズできます。

```js
const IMAGE_WIDTH = null;
```

例

```js
const IMAGE_WIDTH = 1200;
```

すると

```
横幅1200pxにリサイズ
縦横比は維持
```

---

# SVG最適化

SVGは `svgo` を使用して最適化しています。

特に以下を維持しています。

```
viewBox
```

理由

```
削除するとレスポンシブ表示が崩れる場合があるため
```

---

# HTML記述例

生成された画像を全て利用する場合の例
※必要な形式だけピックアップしてご利用などでも良いと思いますー。

```html
<picture>
  <source srcset="image.avif" type="image/avif">
  <source srcset="image.webp" type="image/webp">
  <img src="image.jpg" alt="">
</picture>
```

これにより

1. AVIF
2. WebP
3. JPG/PNG

の順でブラウザが最適な画像を選択します。

---

# トラブルシューティング

## sharpエラー

以下を試してください

```
npm rebuild sharp
```

または

```
npm install --platform=linux --arch=x64 sharp
```

