import SiteLayout from "@/components/site/layout";
import { SITE } from "@/config/site";
import { Head } from "@inertiajs/react";
import Discover from "./discover";
import Faq from "./faq";
import FreeStrip from "./free-strip";
import Hero from "./hero";
import HowItWorks from "./how-it-works";
import Steps from "./steps";
import Topics from "./topics";
import Trust from "./trust";
import Upcoming from "./upcoming";
import OpenContests from "./open-contests";
import OpenCampaigns from "./open-campaigns";

const DESCRIPTION =
    "Sell event tickets, raise money and run voting contests from one account, and get paid through M-Pesa.";

export default function Home({ upcoming, contests, campaigns }) {
    return (
        <>
            <Head title="Home">
                <meta name="description" content={DESCRIPTION} />
                <meta
                    property="og:title"
                    content={`${SITE.name} | ${SITE.tagline}`}
                />
                <meta property="og:description" content={DESCRIPTION} />
                <meta property="og:type" content="website" />
            </Head>
            <Hero />
            <Upcoming events={upcoming} />
            <OpenContests contests={contests} />
            <OpenCampaigns campaigns={campaigns} />
            <FreeStrip />
            <Steps />
            <Discover />
            <Topics />
            <HowItWorks />
            <Trust />
            <Faq />
        </>
    );
}

Home.layout = (page) => <SiteLayout>{page}</SiteLayout>;
