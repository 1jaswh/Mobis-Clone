module.exports = function (options, webpack) {
  const lazyImports = [
    '@nestjs/microservices',
    '@nestjs/microservices/microservices-module',
    '@nestjs/websockets/socket-module',
    'class-transformer/storage',
  ];

  return {
    ...options,
    externals: {
      // Externalize native modules that shouldn't be bundled by Webpack
      'bcrypt': 'commonjs2 bcrypt',
    },
    plugins: [
      ...options.plugins,
      new webpack.IgnorePlugin({
        checkResource(resource) {
          // Ignore all @mapbox/node-pre-gyp internal files
          if (resource.includes('@mapbox/node-pre-gyp')) {
            return true;
          }
          return false;
        },
      }),
    ],
  };
};