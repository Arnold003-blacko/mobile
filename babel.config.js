module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],  // <-- now installed
    plugins: ['react-native-reanimated/plugin'], // Reanimated plugin must be last
  };
};
