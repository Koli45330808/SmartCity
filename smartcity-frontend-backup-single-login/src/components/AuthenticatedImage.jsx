
import { useEffect, useState } from "react";
import api from "../services/api";

export default function AuthenticatedImage({
  fileName,
  alt = "Complaint image",
  className = "",
}) {
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = null;

    async function loadImage() {
      if (!fileName) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(false);
      setImageUrl("");

      try {
        const response = await api.get(
          `/api/images/${encodeURIComponent(fileName)}`,
          {
            responseType: "blob",
          }
        );

        objectUrl = URL.createObjectURL(response.data);

        if (active) {
          setImageUrl(objectUrl);
        }
      } catch (err) {
        console.error("Unable to load image:", err);

        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadImage();

    return () => {
      active = false;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [fileName]);

  if (loading) {
    return (
      <p className="mt-2 text-sm text-slate-500">
        Loading image...
      </p>
    );
  }

  if (error || !imageUrl) {
    return (
      <p className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
        Unable to load image.
      </p>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      className={className}
    />
  );
}
