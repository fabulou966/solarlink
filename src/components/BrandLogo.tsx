import Image from "next/image";

const RATIO = 119 / 128;

export default function BrandLogo({
  height = 48,
  priority = false,
}: {
  height?: number;
  priority?: boolean;
}) {
  const width = Math.round(height * RATIO);
  return (
    <Image
      src="/brand/logo.webp"
      alt="SolarLink"
      width={width}
      height={height}
      priority={priority}
    />
  );
}
