const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const BrowserSyncPlugin = require('browser-sync-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const webpack = require('webpack');

require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

module.exports = {
  mode: isProduction ? 'production' : 'development',
  devtool: isProduction ? 'cheap-source-map' : 'source-map',

  entry: {
    backend: path.resolve(__dirname, 'src/backend.js'),
  },

  output: {
    filename: '[name].js',
    path: path.resolve(__dirname, '../assets/js'),
    clean: false,
  },

  resolve: {
    extensions: ['.js', '.jsx', '.json'],
  },

  plugins: [
    new MiniCssExtractPlugin({
      filename: '../css/[name].css',
      chunkFilename: '../css/[id].css',
    }),
    ...(isProduction ? [] : [
      new BrowserSyncPlugin(
        {
          host: 'localhost',
          port: 3000,
          proxy: 'localhost/dynamic-pricing',
        },
        { reload: true }
      ),
    ]),
    new webpack.IgnorePlugin({
      resourceRegExp: /^\.\/locale$/,
      contextRegExp: /moment$/,
    }),
  ],

  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: 'babel-loader',
      },
      {
        test: /\.(css|scss|sass)$/,
        use: [
          MiniCssExtractPlugin.loader,
          {
            loader: 'css-loader',
            options: {
              sourceMap: !isProduction,
            },
          },
          {
            loader: 'sass-loader',
            options: {
              implementation: require('sass'),
              sourceMap: !isProduction,
              api: 'modern-compiler',
              sassOptions: {
                loadPaths: [path.resolve(__dirname, 'src/sass')],
                // No @charset/BOM per file: the files are concatenated into one bundle, where a BOM
                // in the middle becomes part of the next selector and breaks that rule.
                charset: false,
                // Whitespace and comments only; selectors and declarations stay as written.
                style: isProduction ? 'compressed' : 'expanded',
              },
            },
          },
        ],
      },
      {
        test: /\.(png|jpg|gif|svg)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'images/[name][ext]',
        },
      },
    ],
  },

  optimization: {
    minimize: isProduction,
    minimizer: [
      new TerserPlugin({
        terserOptions: {
          compress: {
            drop_console: isProduction,
          },
          format: {
            comments: false,
          },
        },
        extractComments: false,
      }),
    ],
  },

  performance: {
    hints: isProduction ? 'warning' : false,
    maxEntrypointSize: 1572864,
    maxAssetSize: 1048576,
  },

  stats: 'minimal',
};
