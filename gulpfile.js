// ==============================
// GULPFILE.JS ATUALIZADO
// ==============================
const gulp = require("gulp");
const gulpSass = require("gulp-sass");
const dartSass = require("sass");
const terser = require("gulp-terser");
const cleanCSS = require("gulp-clean-css");
const imagemin = require("gulp-imagemin");
const browserSync = require("browser-sync").create();
const rimraf = require("rimraf");
const rename = require("gulp-rename");

const sass = gulpSass(dartSass);

// ==============================
// PATHS
// ==============================
const paths = {
    styles: { src: "src/scss/**/*.scss", dest: "dist/css/" },
    scripts: { src: "src/js/**/*.js", dest: "dist/js/" },
    images: { src: "src/images/**/*.{png,jpg,jpeg,svg,gif}", dest: "dist/images/" },
    webp: { src: "src/images/**/*.{png,jpg,jpeg}", dest: "dist/images/webp/" },
    html: { src: "src/**/*.html", dest: "dist/" },
};

// ==============================
// LIMPAR DIST
// ==============================
function clean(cb) {
    rimraf("dist", cb);
}

// ==============================
// COMPILAR SASS + MINIFICAR
// ==============================
function styles() {
    return gulp
        .src(paths.styles.src)
        .pipe(sass().on("error", sass.logError))
        .pipe(cleanCSS())
        .pipe(rename({ suffix: ".min" }))
        .pipe(gulp.dest(paths.styles.dest))
        .pipe(browserSync.stream());
}

// ==============================
// MINIFICAR JS
// ==============================
function scripts() {
    return gulp
        .src(paths.scripts.src)
        .pipe(terser())
        .pipe(rename({ suffix: ".min" }))
        .pipe(gulp.dest(paths.scripts.dest))
        .pipe(browserSync.stream());
}

// ==============================
// COPIAR HTML
// ==============================
function html() {
    return gulp.src(paths.html.src).pipe(gulp.dest(paths.html.dest)).pipe(browserSync.stream());
}

// ==============================
// OTIMIZAR IMAGENS
// ==============================
function images() {
    return gulp
        .src(paths.images.src)
        .pipe(
            imagemin([
                imagemin.mozjpeg({ quality: 75 }),
                imagemin.optipng({ optimizationLevel: 5 }),
                imagemin.svgo(),
                imagemin.gifsicle({ optimizationLevel: 3 }),
            ])
        )
        .pipe(gulp.dest(paths.images.dest));
}

// ==============================
// GERAR WEBP
// ==============================
function webpImages() {
    return gulp
        .src(paths.webp.src)
        .pipe(imagemin([imagemin.webp({ quality: 75 })]))
        .pipe(gulp.dest(paths.webp.dest));
}

// ==============================
// SERVIDOR DE DESENVOLVIMENTO
// ==============================
function serve(cb) {
    browserSync.init({ server: { baseDir: "dist" } });
    cb();
}

// ==============================
// RELOAD
// ==============================
function reload(cb) {
    browserSync.reload();
    cb();
}

// ==============================
// WATCH
// ==============================
function watchFiles() {
    gulp.watch(paths.styles.src, gulp.series(styles, reload));
    gulp.watch(paths.scripts.src, gulp.series(scripts, reload));
    gulp.watch(paths.html.src, gulp.series(html, reload));
    gulp.watch(paths.images.src, gulp.series(images, webpImages, reload));
}

// ==============================
// TASKS
// ==============================
exports.clean = clean;
exports.styles = styles;
exports.scripts = scripts;
exports.html = html;
exports.images = images;
exports.webp = webpImages;
exports.watch = watchFiles;
exports.serve = serve;

// Build para produção (sem servidor)
exports.build = gulp.series(
    clean,
    gulp.parallel(styles, scripts, html, images, webpImages)
);

// Default (desenvolvimento com live reload)
exports.default = gulp.series(
    clean,
    gulp.parallel(styles, scripts, html, images, webpImages),
    serve,
    watchFiles
);
