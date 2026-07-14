/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: [
    "http://10.0.0.3:5000",
    "http://localhost:5000",
    "http://127.0.0.1:5000",
    "http://0.0.0.0:5000",
  ],
};

module.exports = nextConfig;