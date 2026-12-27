import { CheckIcon } from "@/components/site/icons";
import Photo from "@/components/site/photo";
import SmartLink from "@/components/site/smart-link";
import { LINKS } from "@/config/site";

const POINTS = [
    "Organizers are verified before they are paid out",
    "Each QR ticket works once and is checked at the gate",
    "Votes count only after payment is confirmed, and organizers cannot edit them",
    "Instant SMS confirmations and receipts for every payment",
];

export default function Trust() {
    return (
        <section
            id="trust"
            className="scroll-mt-24 bg-white py-16 lg:py-24 dark:bg-gray-900"
        >
            <div className="mx-auto grid max-w-(--breakpoint-xl) items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
                <div>
                    <p className="text-sm font-semibold tracking-wide text-brand-500 uppercase dark:text-brand-400">
                        We&rsquo;ve got you covered
                    </p>
                    <h2 className="mt-3 text-heading-six font-semibold text-gray-900 sm:text-heading-five dark:text-white">
                        ELPO PAY is built to be trusted
                    </h2>
                    <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
                        With simple pricing and checks at every step, you can
                        sell, raise money or vote with peace of mind.
                    </p>
                    <ul className="mt-6 space-y-3">
                        {POINTS.map((p) => (
                            <li
                                key={p}
                                className="flex items-start gap-3 text-gray-600 dark:text-gray-300"
                            >
                                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                                    <CheckIcon className="size-3.5" />
                                </span>
                                {p}
                            </li>
                        ))}
                    </ul>
                    <p className="mt-6 text-gray-500 dark:text-gray-400">
                        Read our{" "}
                        <SmartLink
                            href={LINKS.pricing}
                            className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
                        >
                            simple pricing
                        </SmartLink>{" "}
                        and{" "}
                        <SmartLink
                            href={LINKS.terms}
                            className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
                        >
                            terms
                        </SmartLink>
                        .
                    </p>
                </div>

                <div className="aspect-4/3 overflow-hidden rounded-3xl shadow-theme-lg">
                    <Photo src="trust.jpg" alt="" />
                </div>
            </div>
        </section>
    );
}
