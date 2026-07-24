module.exports = {
  root: true,
  extends: ["@nuxt/eslint-config"],
  rules: {
    "vue/multi-word-component-names": "off",
    "no-console": ["warn", { allow: ["warn", "error"] }],
  },
};
