const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = require('webpack').container;
const webpack = require('webpack');
const path = require('path');
const deps = require('./package.json').dependencies;

module.exports = {
  entry: './src/bootstrap.tsx',
  mode: 'development',
  devtool: 'inline-source-map',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].[contenthash].js',
    clean: true,
    publicPath: 'auto',
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js'],
    alias: {
      '@': path.resolve(__dirname, 'src'),
      'shared-ui': path.resolve(__dirname, '../shared-ui/src'),
    },
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: {
          loader: 'ts-loader',
          options: {
            transpileOnly: true,
          },
        },
        exclude: /node_modules/,
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  plugins: [
    new webpack.DefinePlugin({
      'process.env': JSON.stringify({
        NODE_ENV: 'development',
        REACT_APP_API_BASE_URL: process.env.REACT_APP_API_BASE_URL || 'https://api.obir.govt.nz',
        REACT_APP_FEATURE_OFFLINE: process.env.REACT_APP_FEATURE_OFFLINE || 'false',
        REACT_APP_FEATURE_SSO: process.env.REACT_APP_FEATURE_SSO || 'false',
        REACT_APP_FEATURE_BI: process.env.REACT_APP_FEATURE_BI || 'false',
      }),
    }),
    new ModuleFederationPlugin({
      name: 'assessmentApp',
      filename: 'remoteEntry.js',
      exposes: {
        './routes': './src/routes.tsx',
      },
      shared: {
        react: { singleton: true, requiredVersion: deps.react, eager: true },
        'react-dom': { singleton: true, requiredVersion: deps['react-dom'], eager: true },
        'react-router-dom': { singleton: true, requiredVersion: deps['react-router-dom'], eager: true },
        'shared-ui': { singleton: true, eager: true },
      },
    }),
    new HtmlWebpackPlugin({
      template: './public/index.html',
    }),
  ],
  devServer: {
    port: 3001,
    historyApiFallback: true,
    hot: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
    },
  },
};
