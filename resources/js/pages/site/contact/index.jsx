import SiteLayout from "@/components/site/layout";
import { Head, useForm } from "@inertiajs/react";
import {
    FaClock,
    FaEnvelope,
    FaLocationDot,
    FaPhone,
    FaWhatsapp,
} from "react-icons/fa6";

// SAMPLE details. Replace them with your real ones before going live.
const contact = {
    email: "support@elpotechcompany.com",
    phone: "+254 115 899 255",
    whatsapp: "254115899255",
    address: "Chuka, Tharaka-Nithi, Kenya",
    hours: "Monday to Friday, 8am to 5pm",
};

const topics = ["Tickets", "Fund", "Vote", "Payments", "My account", "Other"];
const card =
    "rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3";
const input =
    "w-full rounded-[10px] border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 outline-hidden focus:border-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white";

export default function Contact() {
    const form = useForm({
        name: "",
        email: "",
        phone: "",
        topic: "Tickets",
        message: "",
        website: "",
    });

    const submit = (e) => {
        e.preventDefault();
        form.post("/contact", {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    const field = (name, label, control) => (
        <label className="block">
            <span className="mb-1.5 block text-sm font-medium">{label}</span>
            {control}
            {form.errors[name] && (
                <span className="mt-1 block text-sm text-red-500">
                    {form.errors[name]}
                </span>
            )}
        </label>
    );

    const bind = (name) => ({
        className: input,
        value: form.data[name],
        onChange: (e) => form.setData(name, e.target.value),
    });

    const details = [
        [FaEnvelope, "Email", contact.email, `mailto:${contact.email}`],
        [FaPhone, "Phone", contact.phone, `tel:${contact.phone}`],
        [
            FaWhatsapp,
            "WhatsApp",
            contact.whatsapp,
            `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`,
        ],
        [FaLocationDot, "Address", contact.address],
        [FaClock, "Working hours", contact.hours],
    ].filter(([, , value]) => value);

    return (
        <div className="mx-auto max-w-(--breakpoint-xl) px-4 py-14 sm:px-6">
            <Head title="Contact us" />

            <header className="mx-auto mb-10 max-w-2xl space-y-3 text-center">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                    Contact us
                </h1>
                <p>
                    Questions about tickets, fundraising, voting or a payment?
                    Send us a message.
                </p>
            </header>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <form
                    onSubmit={submit}
                    className={`${card} grid content-start gap-4 lg:grid-cols-2`}
                >
                    {field(
                        "name",
                        "Your name",
                        <input {...bind("name")} autoComplete="name" />,
                    )}
                    {field(
                        "email",
                        "Email",
                        <input
                            type="email"
                            {...bind("email")}
                            autoComplete="email"
                        />,
                    )}
                    {field(
                        "phone",
                        "Phone (optional)",
                        <input
                            type="tel"
                            {...bind("phone")}
                            autoComplete="tel"
                        />,
                    )}
                    {field(
                        "topic",
                        "What is it about?",
                        <select {...bind("topic")}>
                            {topics.map((t) => (
                                <option key={t}>{t}</option>
                            ))}
                        </select>,
                    )}
                    <div className="lg:col-span-2">
                        {field(
                            "message",
                            "Message",
                            <textarea
                                rows={6}
                                maxLength={2000}
                                {...bind("message")}
                            />,
                        )}
                    </div>
                    <input
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                        className="hidden"
                        value={form.data.website}
                        onChange={(e) =>
                            form.setData("website", e.target.value)
                        }
                    />
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="btn-primary h-12 font-semibold lg:col-span-2"
                    >
                        {form.processing ? "Sending…" : "Send message"}
                    </button>
                </form>

                <aside className="flex flex-col rounded-2xl bg-brand-500 p-6 text-white sm:p-8">
                    <h2 className="text-2xl font-semibold">Get in touch</h2>
                    <p className="mt-2 text-sm opacity-90">
                        Reach us in whichever way suits you.
                    </p>
                    <ul className="mt-8 space-y-6">
                        {details.map(([Icon, label, value, href]) => (
                            <li key={label} className="flex items-start gap-4">
                                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/15">
                                    <Icon
                                        aria-hidden="true"
                                        className="size-5"
                                    />
                                </span>
                                <div>
                                    <p className="text-sm opacity-80">
                                        {label}
                                    </p>
                                    {href ? (
                                        <a
                                            href={href}
                                            className="font-semibold break-all hover:underline"
                                        >
                                            {value}
                                        </a>
                                    ) : (
                                        <p className="font-semibold">{value}</p>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-5 border-t-2 border-white pt-6 text-sm">
                        About a payment? Include your M-Pesa code. Never send
                        your M-Pesa PIN or password.
                    </p>
                </aside>
            </div>
        </div>
    );
}

Contact.layout = (page) => <SiteLayout>{page}</SiteLayout>;
