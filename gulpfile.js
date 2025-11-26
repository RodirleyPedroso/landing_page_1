// Gulp + Plugins (COMMONJS VERSION)
const gulp = require("gulp");
const gulpSass = require("gulp-sass");
const dartSass = require("sass");
const terser = require("gulp-terser");
const cleanCSS = require("gulp-clean-css");
const imagemin = require("gulp-imagemin"); // compatível com CJS
const browserSync = require("browser-sync").create();

const sass = gulpSass(dartSass);

// Caminhos
const paths = {
    styles: {
        src: "src/scss/**/*.scss",
        dest: "dist/css/",
    },
    scripts: {
        src: "src/js/**/*.js",
        dest: "dist/js/",
    },
    images: {
        src: "src/images/**/*.{png,jpg,jpeg,svg,gif,webp}",
        dest: "dist/images/",
    },
    html: {
        src: "src/**/*.html",
        dest: "dist/",
    },
};

// Compilar Sass + Minificar
function styles() {
    return gulp
        .src(paths.styles.src)
        .pipe(sass().on("error", sass.logError))
        .pipe(cleanCSS())
        .pipe(gulp.dest(paths.styles.dest));
}

// Minificar JS
function scripts() {
    return gulp.src(paths.scripts.src).pipe(terser()).pipe(gulp.dest(paths.scripts.dest));
}

// Copiar HTML
function html() {
    return gulp.src(paths.html.src).pipe(gulp.dest(paths.html.dest));
}

// Otimizar imagens (PNG/JPG/SVG/GIF) + copiar WEBP sem erro
function images() {
    return gulp
        .src(paths.images.src)
        .pipe(
            imagemin([
                imagemin.mozjpeg({ quality: 75 }),
                imagemin.optipng({ optimizationLevel: 5 }),
                imagemin.svgo(),
                imagemin.gifsicle({ optimizationLevel: 3 })
            ])
        )
        .pipe(gulp.dest(paths.images.dest));
}

// Servidor BrowserSync
function serve(cb) {
    browserSync.init({
        server: {
            baseDir: "dist",
        },
    });
    cb();
}

function reload(cb) {
    browserSync.reload();
    cb();
}

// Watch
function watchFiles() {
    gulp.watch(paths.styles.src, gulp.series(styles, reload));
    gulp.watch(paths.scripts.src, gulp.series(scripts, reload));
    gulp.watch(paths.html.src, gulp.series(html, reload));
    gulp.watch(paths.images.src, gulp.series(images, reload));
}

// Exports
exports.styles = styles;
exports.scripts = scripts;
exports.html = html;
exports.images = images;
exports.watch = watchFiles;
exports.serve = serve;

// Default
exports.default = gulp.series(
    gulp.parallel(styles, scripts, html, images),
    serve,
    watchFiles
);
