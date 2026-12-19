import { simClockPlugin } from './src/composables/simClock.js'
// Quasar configuration — https://v2.quasar.dev/quasar-cli-vite/quasar-config-file
// Без '#q-app/wrappers' — обвивките са само за TypeScript типове и са no-op.
export default function () {
    return {
        boot: ["gbh", "i18n", "fonts", "ux", "pwa"],
        css: ["app.scss"],
        extras: ["material-icons"],

        build: {
            target: {
                browser: ["es2022", "firefox115", "chrome115", "safari15"],
                node: "node20",
            },
            vueRouterMode: "hash",
            publicPath: "/theatlasofknowledge/",
            // <gbh-hub-link> е уеб компонент от gamebookhub.com/embed/hub-link.js, не Vue компонент
            vueLoaderOptions: {
                compilerOptions: { isCustomElement: (tag) => tag.startsWith("gbh-") },
            },
            viteVuePluginOptions: {
                template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("gbh-") } },
            },
            extendViteConf(viteConf) {
                // симулациите спират анимацията си, докато не се виждат (src/composables/simClock.js)
                viteConf.plugins = [simClockPlugin(), ...(viteConf.plugins || [])];
                viteConf.define = Object.assign({}, viteConf.define, {
                    __VUE_I18N_FULL_INSTALL__: true,
                    __VUE_I18N_LEGACY_API__: false,
                    __INTLIFY_PROD_DEVTOOLS__: false,
                });
            },
        },

        devServer: { open: false, port: 9000 },

        framework: {
            config: {
                dark: true,
                brand: {
                    primary: "#f5c451",
                    secondary: "#7c6cf2",
                    accent: "#3dd6c6",
                    dark: "#141731",
                    "dark-page": "#0e1027",
                    positive: "#5be39b",
                    negative: "#ff6b81",
                    info: "#62b6ff",
                    warning: "#ffb86b",
                },
            },
            iconSet: "material-icons",
            lang: "bg",
            plugins: ["Notify", "LocalStorage", "Dialog", "LoadingBar"],
        },

        animations: [
            "fadeIn",
            "fadeOut",
            "fadeInUp",
            "zoomIn",
            "bounceIn",
            "tada",
        ],
        ssr: { pwa: false },
        pwa: {},
    };
}
