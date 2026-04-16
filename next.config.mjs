const allowedDevOrigins = process.env.NEXT_PUBLIC_ALLOWED_DEV_ORIGINS
  ? process.env.NEXT_PUBLIC_ALLOWED_DEV_ORIGINS.split(",").map((value) => value.trim()).filter(Boolean)
  : ["localhost", "127.0.0.1", "192.168.1.221"]

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins,
  images: {
    unoptimized: true,
  },
}

export default nextConfig
