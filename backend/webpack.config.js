const { compilerOptions } = require('./tsconfig.json');
const { pathsToModuleNameMapper } = require('ts-jest');

module.exports = function (options) {
  return {
    ...options,
    externals: [
      ...(options.externals || []),
      // Native addons must not be bundled by webpack
      { bcrypt: 'commonjs bcrypt' },
    ],
  };
};
