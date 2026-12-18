import { useEffect, useState } from "react";
import { getCachedImageUrl, isDirectImageSrc, resolveImageUrl } from "@/lib/firebase";

type StorageImageProps = {
  src?: string;
  alt: string;
  className?: string;
  loading?: "eager" | "lazy";
};

export const StorageImage = ({ src, alt, className, loading }: StorageImageProps) => {
  const [resolvedSrc, setResolvedSrc] = useState<string | undefined>(() => getCachedImageUrl(src));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);
    if (!src) {
      setResolvedSrc(undefined);
      return;
    }
    if (isDirectImageSrc(src)) {
      setResolvedSrc(src);
      return;
    }
    const cached = getCachedImageUrl(src);
    if (cached) {
      setResolvedSrc(cached);
      return;
    }
    setResolvedSrc(undefined);
    resolveImageUrl(src)
      .then((url) => { if (active) setResolvedSrc(url); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [src]);

  if (!src || failed || !resolvedSrc) return null;

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      className={className}
      loading={loading}
      onError={() => setFailed(true)}
    />
  );
};
