import { useEffect, useState } from "react";

/** Selector compartido para cargar y previsualizar imágenes del catálogo. */
export default function ImagePicker({
  id,
  label,
  file,
  onFileChange,
  fieldProps = {},
  currentImageUrl = "",
  error = "",
  required = false,
}) {
  const [preview, setPreview] = useState({ file: null, url: "" });

  useEffect(() => {
    if (!file) return undefined;
    const reader = new FileReader();
    reader.onload = () => setPreview({ file, url: String(reader.result) });
    reader.readAsDataURL(file);
    return () => reader.abort();
  }, [file]);

  const imageUrl = (preview.file === file && preview.url) || currentImageUrl;

  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-medium">
        {label}
        {required ? " *" : ""}
      </label>
      <input
        {...fieldProps}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : `${id}-help`}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 file:mr-3 file:rounded-md file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:font-semibold file:text-brand-900"
        onChange={(event) => {
          fieldProps.onChange?.(event);
          onFileChange(event.target.files?.[0] ?? null);
        }}
      />
      <p id={`${id}-help`} className="mt-1 text-xs text-muted">
        JPG, PNG o WEBP; máximo 2 MB.
      </p>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
      {imageUrl && (
        <img
          src={imageUrl}
          alt="Vista previa del servicio"
          className="mt-3 h-40 w-40 rounded-lg border border-slate-200 bg-slate-950 object-contain"
        />
      )}
    </div>
  );
}
