const { src, dest, series, watch } = require('gulp');
const svgmin = require('gulp-svgmin');
const sharp = require('sharp');
const through = require('through2');
const path = require('path');

// --- 設定 ---
const paths = {
  src: 'src/**/*.{jpg,png}', // 処理対象のファイル
  svg: 'src/**/*.svg', // SVGファイルの処理対象
  dist: 'dist/assets/', // 出力先フォルダ
};

const IMAGE_WIDTH = null; // リサイズしたい幅 (nullならそのまま)
const WEBP_QUALITY = 80; // webp形式の品質
const AVIF_QUALITY = 70; // avif形式の品質
const QUALITY = 85; // jpg・pngの品質

// 💡 sharpを使って画像を変換する
function processImage(format, quality, width = null) {
  return through.obj(function (file, encoding, callback) {
    if (file.isNull() || file.isStream()) {
      return callback(null, file);
    }

    const originalExt = path.extname(file.path) || ''; // 変換前の拡張子を保持しておく
    const originalExtNoDot = originalExt ? originalExt.slice(1) : '';
    // sharpのフォーマット名は 'jpeg' を使うため、jpgはjpegに正規化する
    const originalFormat = originalExtNoDot === 'jpg' ? 'jpeg' : originalExtNoDot;
    let image = sharp(file.contents);

    // リサイズ処理の適用
    if (width) {
      image = image.resize({ width, fit: 'contain' });
    }

    // 圧縮とフォーマット変換を実行
    const targetFormat =
      format === 'original' && originalFormat
        ? originalFormat // 元のフォーマット（jpeg, pngなど）
        : format; // 'webp', 'avif'など指定されたフォーマット

    // まず入力バッファがsharpで認識可能か確認してから変換を行う
    image
      .metadata()
      .then(() => {
        image.toFormat(targetFormat, { quality: quality }).toBuffer((err, buffer) => {
          if (err) {
            return callback(err);
          }

          const newFile = file.clone({ contents: false });
          newFile.contents = buffer;

          // ファイルパスの拡張子を正しく差し替える
          if (originalExt) {
            if (format === 'original') {
              newFile.path = file.path; // 元のパスのまま
            } else {
              newFile.path = file.path.replace(new RegExp(originalExt + '$'), `.${format}`);
            }
          } else if (format !== 'original') {
            // 拡張子が元々無ければフォーマットを付与
            newFile.path = `${file.path}.${format}`;
          }

          callback(null, newFile);
        });
      })
      .catch((err) => callback(err));
  });
}

// 🖼️ タスク: WebPファイルを生成
function convertToWebp() {
  console.log('--- WebPファイルを生成中... ---');
  return src(paths.src, { encoding: false })
    .pipe(processImage('webp', WEBP_QUALITY, IMAGE_WIDTH)) // format: webp, quality: 指定した数値, width: 指定した数値
    .pipe(dest(paths.dist));
}

// 🖼️ タスク: AVIFファイルを生成
function convertToAvif() {
  console.log('--- AVIFファイルを生成中... ---');
  return src(paths.src, { encoding: false })
    .pipe(processImage('avif', AVIF_QUALITY, IMAGE_WIDTH)) // format: avif, quality: 70
    .pipe(dest(paths.dist));
}

// 🖼️ SVG最適化タスク
function optimizeSvg() {
  console.log('--- SVGファイルを最適化中 (svgo使用)... ---');
  return src(paths.svg)
    .pipe(
      svgmin({
        plugins: [
          {
            name: 'preset-default',
            params: {
              overrides: {
                removeViewBox: false, // viewBoxを削除しないように設定 (削除するとレイアウト崩れの原因になることがあるため)
              },
            },
          },
          'cleanupListOfValues', // 不要なリストの値を削除
        ],
      }),
    )
    .pipe(dest(paths.dist));
}

// 🖼️ タスク: 元のフォーマットのまま最適化/リサイズ
function optimizeOriginal() {
  console.log('--- 元のフォーマットを最適化中... ---');
  return (
    src(paths.src, { encoding: false })
      // processImageの第三引数をtrueにして、拡張子を元に戻すフラグとする
      .pipe(processImage('original', QUALITY, IMAGE_WIDTH))
      .pipe(dest(paths.dist))
  );
}

// 👁️ ウォッチ機能 案件中に組み込むときとかの参考に
function watchFiles() {
  console.log('--- ファイル変更を監視中... ---');
  watch(paths.src, images);
  watch(paths.svg, optimizeSvg);
}

// 全てのタスクをまとめて実行するビルドタスクを更新
const images = series(optimizeOriginal, convertToWebp, convertToAvif);
const build = series(images, optimizeSvg);

exports.images = images;
exports.svg = optimizeSvg;
exports.build = build;
exports.watch = watchFiles;
exports.default = series(build, watchFiles);
