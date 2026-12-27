import { PlayIcon } from "@/components/site/icons";
import Photo from "@/components/site/photo";
import { SITE } from "@/config/site";
import { useState } from "react";

export default function HowItWorks() {
    const [playing, setPlaying] = useState(false);
    const video = SITE.howItWorksVideo;

    return (
        <section
            id="how-it-works"
            className="scroll-mt-24 bg-brand-950 py-16 lg:py-24"
        >
            <div className="mx-auto max-w-(--breakpoint-xl) px-4 text-center sm:px-6">
                <h2 className="text-heading-six font-semibold text-white sm:text-heading-five">
                    How ELPO PAY works
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-lg text-gray-300">
                    See how organizers sell tickets, raise money and run votes
                    in minutes.
                </p>

                <div className="relative mx-auto mt-10 aspect-video max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-brand-900 shadow-theme-xl">
                    {playing && video ? (
                        <iframe
                            src={`${video}?autoplay=1`}
                            title="How ELPO PAY works"
                            allow="autoplay; encrypted-media; fullscreen"
                            allowFullScreen
                            className="size-full"
                        />
                    ) : (
                        <>
                            <Photo src="event-2.jpg" alt="" />
                            <div className="absolute inset-0 flex items-center justify-center bg-brand-950/30">
                                {video ? (
                                    <button
                                        type="button"
                                        onClick={() => setPlaying(true)}
                                        aria-label="Play video"
                                        className="flex size-20 items-center justify-center rounded-full bg-white text-brand-600 shadow-theme-xl transition hover:scale-105"
                                    >
                                        <PlayIcon className="size-8 translate-x-0.5" />
                                    </button>
                                ) : (
                                    <span className="rounded-full bg-white/15 px-5 py-2 text-sm font-medium text-white backdrop-blur">
                                        Video coming soon
                                    </span>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}
