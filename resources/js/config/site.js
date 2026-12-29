// One place to edit the website's text, menus and links.
// "#" means the page is not built yet.

export const SITE = {
    name: "ELPO PAY",
    tagline: "Raise it. Sell it. Vote on it.",
    company: "ELPO TECH COMPANY LIMITED",
    // Paste a YouTube embed link here (https://www.youtube.com/embed/XXXX)
    // to turn on the play button in the "How it works" section.
    howItWorksVideo: "https://www.youtube.com/embed/IXAKj86vepI",
};

// Until the real login/register pages exist, these point at the template previews.
// Later, change them to the full app address, e.g. "https://app.elpopay.co.ke/login".
export const LINKS = {
    login: "/signin",
    register: "/signup",
    fundraisers: "/campaigns",
    pricing: "#pricing",
    help: "contact",
    about: "/about",
    contact: "/contact",
    search: "/events",
    events: "/events",
    contests: "/contests",
    terms: "/terms",
    privacy: "/privacy",
    cookies: "/cookies",
    facebook: "https://www.facebook.com/profile.php?id=61598223261381",
    x: "https://www.tiktok.com/@elpo_pay",
    instagram: "https://www.instagram.com/elpo_pay/",
    youtube: "https://www.youtube.com/@elpo_tech",
};

export const NAV = {
    discover: {
        label: "Discover",
        items: [
            {
                label: "Events & tickets",
                text: "Concerts, shows, school and church events",
                href: LINKS.events,
            },
            {
                label: "Fundraisers",
                text: "Support causes and people you care about",
                href: LINKS.fundraisers,
            },
            {
                label: "Voting contests",
                text: "Pageants, awards and talent shows",
                href: LINKS.contests,
            },
        ],
    },
    create: {
        label: "Create",
        items: [
            {
                label: "Sell tickets",
                text: "QR tickets, scanned once at the gate",
                href: LINKS.register,
            },
            {
                label: "Raise money",
                text: "Fixed or open amounts, paid by M-Pesa",
                href: LINKS.register,
            },
            {
                label: "Run a vote",
                text: "Free or paid voting with trusted counting",
                href: LINKS.register,
            },
        ],
    },
    about: {
        label: "About",
        items: [
            {
                label: "How it works",
                text: "Three steps from idea to payout",
                href: "/#how-it-works",
            },
            {
                label: "Pricing",
                text: "5% on paid items, nothing on free ones",
                href: "/#pricing",
            },
            {
                label: "Trust & safety",
                text: "How we protect organizers and supporters",
                href: "/#trust",
            },
            {
                label: "Help centre",
                text: "Answers and support",
                href: LINKS.help,
            },
            {
                label: "About ELPO PAY",
                text: "The team behind ELPO PAY",
                href: LINKS.about,
            },
            {
                label: "Contact us",
                text: "We reply within working days",
                href: LINKS.contact,
            },
        ],
    },
};

export const FOOTER_COLUMNS = [
    {
        title: "Discover",
        links: NAV.discover.items.map(({ label, href }) => ({ label, href })),
    },
    {
        title: "Create",
        links: NAV.create.items.map(({ label, href }) => ({ label, href })),
    },
    {
        title: "About",
        links: [
            { label: "How it works", href: "/#how-it-works" },
            { label: "Pricing", href: "/#pricing" },
            { label: "Trust & safety", href: "/#trust" },
            { label: "About ELPO PAY", href: LINKS.about },
        ],
    },
    {
        title: "Resources",
        links: [
            { label: "Help centre", href: LINKS.help },
            { label: "Contact us", href: LINKS.contact },
            { label: "Terms", href: LINKS.terms },
            { label: "Privacy notice", href: LINKS.privacy },
        ],
    },
];

export const CATEGORIES = [
    "Medical",
    "Education",
    "Bereavement",
    "Community",
    "Church / Faith",
    "Business",
    "Emergency",
    "Sports",
    "Other",
];
