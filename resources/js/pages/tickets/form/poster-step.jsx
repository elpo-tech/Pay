import { useState } from "react";
import { Link, router } from "@inertiajs/react";
import Cropper from "react-easy-crop";
import { Button } from "@/components/ui/button";

// Cuts the chosen area out of the picture and saves it as a 1080 x 1350 JPG.
function cropImage(src, area) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = 1080;
            canvas.height = 1350;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, 1080, 1350);
            ctx.drawImage(
                image,
                area.x,
                area.y,
                area.width,
                area.height,
                0,
                0,
                1080,
                1350,
            );
            canvas.toBlob(
                (blob) =>
                    blob
                        ? resolve(
                              new File([blob], "poster.jpg", {
                                  type: "image/jpeg",
                              }),
                          )
                        : reject(),
                "image/jpeg",
                0.85,
            );
        };
        image.onerror = reject;
        image.src = src;
    });
}

export default function PosterStep({ event }) {
    const [source, setSource] = useState(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [area, setArea] = useState(null);
    const [error, setError] = useState(null);
    const [saving, setSaving] = useState(false);

    const choose = (e) => {
        const file = e.target.files[0];
        e.target.value = ""; // lets the same file be picked again
        if (!file) return;
        if (!["image/jpeg", "image/png"].includes(file.type)) {
            setError("Choose A JPG Or PNG Picture.");
            return;
        }
        setError(null);
        setZoom(1);
        setCrop({ x: 0, y: 0 });
        setSource(URL.createObjectURL(file));
    };

    const upload = async () => {
        setSaving(true);
        try {
            const poster = await cropImage(source, area);
            router.post(
                `/tickets/${event.id}/poster`,
                { poster },
                {
                    onError: (errors) => setError(errors.poster),
                    onFinish: () => setSaving(false),
                },
            );
        } catch {
            setError("We Could Not Read That Picture. Try Another One.");
            setSaving(false);
        }
    };

    const picker = (text) => (
        <label className="cursor-pointer text-sm font-medium text-brand-500">
            {text}
            <input
                type="file"
                accept="image/jpeg,image/png"
                className="sr-only"
                onChange={choose}
            />
        </label>
    );

    return (
        <>
            <div className="px-5 py-6 sm:px-8">
                <div className="mx-auto max-w-xs">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 dark:border-gray-700 dark:bg-white/3">
                        {source ? (
                            <Cropper
                                image={source}
                                crop={crop}
                                zoom={zoom}
                                aspect={4 / 5}
                                onCropChange={setCrop}
                                onZoomChange={setZoom}
                                onCropComplete={(_, pixels) => setArea(pixels)}
                            />
                        ) : event.poster ? (
                            <img
                                src={event.poster}
                                alt="Event Poster"
                                className="size-full object-cover"
                            />
                        ) : (
                            <div className="flex size-full flex-col items-center justify-center gap-2 p-4 text-center">
                                {picker("Choose A Picture")}
                                <span className="text-xs text-gray-400">
                                    JPG Or PNG
                                </span>
                            </div>
                        )}
                    </div>

                    {source && (
                        <label className="mt-4 flex items-center gap-3 text-sm text-gray-500">
                            Zoom
                            <input
                                type="range"
                                min="1"
                                max="3"
                                step="0.05"
                                value={zoom}
                                className="w-full"
                                onChange={(e) =>
                                    setZoom(Number(e.target.value))
                                }
                            />
                        </label>
                    )}

                    <div className="mt-4 text-center">
                        {(source || event.poster) &&
                            picker("Choose A Different Picture")}
                        {error && (
                            <p className="mt-2 text-sm text-red-500">{error}</p>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between border-t border-gray-200 px-5 py-4 sm:px-8 dark:border-gray-800">
                <Link
                    href={`/tickets/${event.id}/edit?step=2`}
                    className="text-sm font-medium text-gray-500"
                >
                    ← Back
                </Link>
                {source ? (
                    <Button
                        type="button"
                        onClick={upload}
                        disabled={saving || !area}
                    >
                        {saving ? "Uploading…" : "Save And Continue"}
                    </Button>
                ) : (
                    <Button
                        type="button"
                        disabled={!event.poster}
                        onClick={() =>
                            router.visit(`/tickets/${event.id}/edit?step=4`)
                        }
                    >
                        Continue
                    </Button>
                )}
            </div>
        </>
    );
}
