const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.sourceExts = [...config.resolver.sourceExts, 'sql', 'wasm', 'mjs'];
config.resolver.assetExts.push('db');
config.resolver.assetExts.push('csv');

config.resolver.conditionNames = ['import', 'require', 'react-native'];

module.exports = config;