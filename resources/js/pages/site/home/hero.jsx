import ButtonLink from "@/components/site/button-link";
import CtaButton from "@/components/site/cta-button";
import { CheckIcon } from "@/components/site/icons";
import Photo from "@/components/site/photo";
import { SITE } from "@/config/site";

function Chip({ className, children }) {
    return (
        <div
            className={`absolute flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-sm font-medium text-gray-800 shadow-theme-lg ${className}`}
        >
            <span className="flex size-6 items-center justify-center rounded-full bg-green-100 text-green-600">
                <CheckIcon className="size-3.5" />
            </span>
            {children}
        </div>
    );
}

export default function Hero() {
    return (
        <section className="relative isolate overflow-hidden bg-brand-950">
            <img
                src="/images/shape/grid-01.svg"
                alt=""
                className="pointer-events-none absolute inset-0 -z-10 size-full object-cover opacity-20"
            />
            <div className="mx-auto grid max-w-(--breakpoint-2xl) items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-10">
                <div>
                    <p className="inline-flex rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-medium text-brand-200">
                        {SITE.tagline}
                    </p>
                    <h1 className="mt-6 text-4xl leading-tight font-semibold text-white sm:text-5xl lg:text-heading-three">
                        Where Successful Events Tabby, Fundraisers And Votes
                        Start
                    </h1>
                    <p className="mt-5 max-w-xl text-lg text-gray-300">
                        Sell Tickets, Raise Money and Run Voting Contests from
                        One Account, and Get Paid Straight to M-Pesa or Bank.
                    </p>
                    <div className="mt-8 flex flex-wrap items-center gap-3">
                        <CtaButton size="lg" loggedInLabel="Go to dashboard" />
                        <ButtonLink
                            href="/#how-it-works"
                            size="lg"
                            variant="outlineLight"
                        >
                            See How it Works
                        </ButtonLink>
                    </div>
                    <p className="mt-5 text-sm text-gray-400">
                        Free to Start. Supporters Need No Account, Only a Phone
                        Number.
                    </p>
                </div>

                {/* Picture collage */}
                <div className="relative mx-auto aspect-square w-full max-w-lg">
                    <div className="absolute inset-[9%] overflow-hidden rounded-full border-8 border-white/10">
                        <Photo src="donate.jpg" alt="" />
                    </div>
                    <div className="absolute start-[2%] top-[4%] size-[34%] overflow-hidden rounded-full border-4 border-brand-950">
                        <Photo src="event-2.jpg" alt="" />
                    </div>
                    <div className="absolute end-[0%] bottom-[8%] size-[38%] overflow-hidden rounded-full border-4 border-brand-950">
                        <Photo src="vote-1.jpg" alt="" />
                    </div>
                    <Chip className="end-[2%] top-[12%]">Payment received</Chip>
                    <Chip className="start-[0%] bottom-[16%]">
                        Ticket issued
                    </Chip>
                </div>
            </div>
        </section>
    );
}
