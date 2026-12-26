/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Permissions-Policy",
            value:
              'camera=(self "https://identity.dojah.io"), geolocation=(self "https://identity.dojah.io")',
          },
        ],
      },
    ];
  },
};
module.exports = nextConfig;