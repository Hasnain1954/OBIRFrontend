const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = require('webpack').container;
const webpack = require('webpack');
const path = require('path');
const deps = require('./package.json').dependencies;

const remoteUrls = {
  development: {
    assessmentApp: 'http://localhost:3001/remoteEntry.js?t=' + Date.now(),
    rangeApp: 'http://localhost:3002/remoteEntry.js?t=' + Date.now(),
    planApp: 'http://localhost:3003/remoteEntry.js?t=' + Date.now(),
    workflowApp: 'http://localhost:3004/remoteEntry.js?t=' + Date.now(),
    reportingApp: 'http://localhost:3005/remoteEntry.js?t=' + Date.now(),
    adminApp: 'http://localhost:3006/remoteEntry.js?t=' + Date.now(),
  },
  production: {
    assessmentApp: process.env.REACT_APP_ASSESSMENT_APP_URL || 'https://assessment.obir.govt.nz/remoteEntry.js',
    rangeApp: process.env.REACT_APP_RANGE_APP_URL || 'https://range.obir.govt.nz/remoteEntry.js',
    planApp: process.env.REACT_APP_PLAN_APP_URL || 'https://plan.obir.govt.nz/remoteEntry.js',
    workflowApp: process.env.REACT_APP_WORKFLOW_APP_URL || 'https://workflow.obir.govt.nz/remoteEntry.js',
    reportingApp: process.env.REACT_APP_REPORTING_APP_URL || 'https://reporting.obir.govt.nz/remoteEntry.js',
    adminApp: process.env.REACT_APP_ADMIN_APP_URL || 'https://admin.obir.govt.nz/remoteEntry.js',
  },
};

module.exports = (env, argv) => {
  const isDevelopment = argv.mode === 'development';
  const remotes = remoteUrls[isDevelopment ? 'development' : 'production'];

  return {
    entry: './src/index.tsx',
    mode: isDevelopment ? 'development' : 'production',
    devtool: isDevelopment ? 'inline-source-map' : 'source-map',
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
              transpileOnly: true, // Faster builds, no type checking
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
          NODE_ENV: isDevelopment ? 'development' : 'production',
          REACT_APP_API_BASE_URL: process.env.REACT_APP_API_BASE_URL || 'https://api.obir.govt.nz',
          REACT_APP_FEATURE_OFFLINE: process.env.REACT_APP_FEATURE_OFFLINE || 'false',
          REACT_APP_FEATURE_SSO: process.env.REACT_APP_FEATURE_SSO || 'false',
          REACT_APP_FEATURE_BI: process.env.REACT_APP_FEATURE_BI || 'false',
        }),
      }),
      new ModuleFederationPlugin({
        name: 'shell',
        filename: 'remoteEntry.js',
        remotes: {
          assessmentApp: `assessmentApp@${remotes.assessmentApp}`,
          rangeApp: `rangeApp@${remotes.rangeApp}`,
          planApp: `planApp@${remotes.planApp}`,
          workflowApp: `workflowApp@${remotes.workflowApp}`,
          reportingApp: `reportingApp@${remotes.reportingApp}`,
          adminApp: `adminApp@${remotes.adminApp}`,
        },
        shared: {
          react: { singleton: true, requiredVersion: deps.react, eager: true, strictVersion: false },
          'react-dom': { singleton: true, requiredVersion: deps['react-dom'], eager: true, strictVersion: false },
          'react-router-dom': { singleton: true, requiredVersion: deps['react-router-dom'], eager: true, strictVersion: false },
          '@reduxjs/toolkit': { singleton: true, requiredVersion: deps['@reduxjs/toolkit'], eager: true, strictVersion: false },
          'react-redux': { singleton: true, requiredVersion: deps['react-redux'], eager: true, strictVersion: false },
          axios: { singleton: true, requiredVersion: deps.axios, eager: true, strictVersion: false },
          'shared-ui': { singleton: true, eager: true },
        },
      }),
      new HtmlWebpackPlugin({
        template: './public/index.html',
      }),
    ],
    devServer: {
      port: 3000,
      historyApiFallback: true,
      hot: true,
      open: true,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    },
  };
};
