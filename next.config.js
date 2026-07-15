/** @type {import('next').NextConfig} */
const path = require("path");

const nextConfig = {
  allowedDevOrigins: [
    "http://10.0.0.3:5000",
    "http://localhost:5000",
    "http://127.0.0.1:5000",
    "http://0.0.0.0:5000",
    "http://192.168.68.58:5000",
    "http://192.168.68.58",
  ],
  turbopack: {
    root: path.resolve(__dirname),
  },
};

module.exports = nextConfig;