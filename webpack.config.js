import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import webpack from 'webpack';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// SOLO local usa archivo .env.local.
const isCI = process.env.CI === 'true';

const env = isCI
    ? process.env
    : (dotenv.config({ path: '.env.local' }).parsed ?? {});

const envKeys = Object.fromEntries(
    Object.entries(env).map(([key, value]) => [
        `process.env.${key}`,
        JSON.stringify(value ?? ''),
    ])
);

export default {
    entry: './src/frontend/main.ts',

    output: {
        path: path.resolve(__dirname, 'public/dist'),
        filename: 'bundle.js',
        publicPath: '/dist/',
        clean: true,
    },

    resolve: {
        extensions: ['.ts', '.js'],
    },

    module: {
        rules: [
            {
                test: /\.ts$/,
                exclude: /node_modules/,
                use: {
                    loader: 'swc-loader',
                    options: {
                        jsc: {
                            parser: {
                                syntax: 'typescript',
                            },
                            target: 'esnext',
                        },
                        module: {
                            type: 'es6',
                        },
                    },
                },
            },
            {
                test: /\.css$/,
                use: ['style-loader', 'css-loader'],
            },
        ],
    },

    plugins: [new webpack.DefinePlugin(envKeys)],

    devtool: false,
};
