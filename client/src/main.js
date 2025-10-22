// src/main.js
import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import { installImageFixers } from "./utils/imageUrlFixer";

// Fix for mixed content warnings
installImageFixers();

// Import Tailwind CSS
import "./assets/tailwind.css";

const app = createApp(App);

app.use(router);

app.mount("#app");
