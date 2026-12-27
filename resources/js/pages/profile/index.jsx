import { useForm } from "@inertiajs/react";
import AppLayout from "@/components/layout/app-layout";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useId, useState } from "react";
import { EyeCloseIcon, EyeIcon, PencilIcon, UserCircleIcon } from "@/icons";

const box =
    "rounded-2xl border border-gray-200 p-5 lg:p-6 dark:border-gray-800";
const title =
    "text-base font-semibold text-gray-800 sm:text-lg dark:text-white/90";
const muted = "text-sm text-gray-500 dark:text-gray-400";
const strong = "text-sm font-medium text-gray-800 dark:text-white/90";

function Badge({ ok, children }) {
    const color = ok
        ? "bg-green-50 text-green-700 dark:bg-green-500/15 dark:text-green-400"
        : "bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400";
    return (
        <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${color}`}
        >
            {children}
        </span>
    );
}

function Info({ label, value }) {
    return (
        <div>
            <p className={`mb-1 ${muted}`}>{label}</p>
            <p className={`${strong} break-words`}>{value || "—"}</p>
        </div>
    );
}

function Row({ heading, text, action }) {
    return (
        <div className="flex flex-col justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
            <div>
                <h4 className={`mb-1 ${strong}`}>{heading}</h4>
                <div className={`flex flex-wrap items-center gap-2 ${muted}`}>
                    {text}
                </div>
            </div>
            <div className="shrink-0">{action}</div>
        </div>
    );
}

function Field({ form, name, label, type = "text", ...props }) {
    const id = useId();
    const [show, setShow] = useState(false);
    const isPassword = type === "password";

    return (
        <div>
            <label htmlFor={id} className={`mb-1.5 block ${muted}`}>
                {label}
            </label>
            <div className="relative">
                <Input
                    {...props}
                    id={id}
                    type={isPassword && show ? "text" : type}
                    className={isPassword ? "pe-11" : undefined}
                    value={form.data[name]}
                    onChange={(e) => form.setData(name, e.target.value)}
                />
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShow(!show)}
                        aria-label={show ? "Hide password" : "Show password"}
                        className="absolute inset-y-0 end-0 flex items-center px-3 text-gray-500 dark:text-gray-400"
                    >
                        {show ? (
                            <EyeIcon className="size-5" />
                        ) : (
                            <EyeCloseIcon className="size-5" />
                        )}
                    </button>
                )}
            </div>
            {form.errors[name] && (
                <span className="mt-1 block text-sm text-red-500">
                    {form.errors[name]}
                </span>
            )}
        </div>
    );
}

function Modal({ open, onClose, heading, children }) {
    return (
        <Dialog open={open} onOpenChange={(value) => !value && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className={title}>{heading}</DialogTitle>
                </DialogHeader>
                {children}
            </DialogContent>
        </Dialog>
    );
}

function DetailsForm({ profile, onDone }) {
    const form = useForm({
        first_name: profile.first_name ?? "",
        last_name: profile.last_name ?? "",
    });

    const save = (e) => {
        e.preventDefault();
        form.put("/profile", { preserveScroll: true, onSuccess: onDone });
    };

    return (
        <form onSubmit={save} className="space-y-4">
            <Field form={form} name="first_name" label="First name" />
            <Field form={form} name="last_name" label="Last name" />
            <Button type="submit" className="w-full" disabled={form.processing}>
                Save changes
            </Button>
        </form>
    );
}

function PhoneForm({ phone, pendingPhone, onDone }) {
    const send = useForm({ phone: pendingPhone ?? phone ?? "" });
    const check = useForm({ code: "" });

    const sendCode = (e) => {
        e.preventDefault();
        send.post("/profile/phone", { preserveScroll: true });
    };
    const verify = (e) => {
        e.preventDefault();
        check.post("/profile/phone/verify", {
            preserveScroll: true,
            onSuccess: onDone,
        });
    };

    return (
        <div className="space-y-5">
            <form onSubmit={sendCode} className="space-y-3">
                <Field
                    form={send}
                    name="phone"
                    label="Phone number"
                    type="tel"
                    placeholder="0712 345 678"
                />
                <Button
                    type="submit"
                    variant="outline"
                    className="w-full"
                    disabled={send.processing}
                >
                    {pendingPhone ? "Send a new code" : "Send code"}
                </Button>
            </form>
            {pendingPhone && (
                <form onSubmit={verify} className="space-y-3">
                    <Field
                        form={check}
                        name="code"
                        label="6-digit code"
                        inputMode="numeric"
                        maxLength={6}
                    />
                    <Button
                        type="submit"
                        className="w-full"
                        disabled={check.processing}
                    >
                        Verify number
                    </Button>
                </form>
            )}
        </div>
    );
}

function PasswordForm({ hasPassword, onDone }) {
    const form = useForm({
        current_password: "",
        password: "",
        password_confirmation: "",
    });

    const save = (e) => {
        e.preventDefault();
        form.put("/profile/password", {
            preserveScroll: true,
            onSuccess: onDone,
        });
    };

    return (
        <form onSubmit={save} className="space-y-4">
            {hasPassword && (
                <Field
                    form={form}
                    name="current_password"
                    label="Current password"
                    type="password"
                />
            )}
            <Field
                form={form}
                name="password"
                label="New password"
                type="password"
            />
            <Field
                form={form}
                name="password_confirmation"
                label="Confirm new password"
                type="password"
            />
            <Button type="submit" className="w-full" disabled={form.processing}>
                Save password
            </Button>
        </form>
    );
}

function KycForm({ profile, onDone }) {
    const form = useForm({
        full_name:
            `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim(),
        id_number: "",
    });

    const save = (e) => {
        e.preventDefault();
        form.post("/profile/kyc", { preserveScroll: true, onSuccess: onDone });
    };

    return (
        <form onSubmit={save} className="space-y-4">
            <Field
                form={form}
                name="full_name"
                label="Full name, as on your ID"
            />
            <Field
                form={form}
                name="id_number"
                label="National ID number"
                inputMode="numeric"
            />
            <p className={muted}>
                We use these to confirm who receives payouts.
            </p>
            <Button type="submit" className="w-full" disabled={form.processing}>
                Submit
            </Button>
        </form>
    );
}

export default function Profile({
    profile,
    hasPassword,
    phoneVerified,
    pendingPhone,
    kycLevel,
}) {
    const [modal, setModal] = useState(null); // "details" | "phone" | "kyc" | "password"
    const close = () => setModal(null);

    return (
        <>
            <PageMeta title="Profile" description="Your ELPO PAY profile" />
            <PageBreadcrumb pageTitle="Profile" />

            <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
                <div className={`${box} flex items-center gap-4`}>
                    <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 dark:bg-white/10 dark:text-gray-300">
                        <UserCircleIcon className="size-9" />
                    </span>
                    <div className="min-w-0">
                        <h3 className={title}>
                            {profile.first_name} {profile.last_name}
                        </h3>
                        <p className={`${muted} break-words`}>
                            {profile.email}
                        </p>
                    </div>
                </div>

                <div className={box}>
                    <div className="mb-5 flex items-center justify-between gap-4">
                        <h3 className={title}>Personal information</h3>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="gap-2"
                            onClick={() => setModal("details")}
                        >
                            <PencilIcon className="size-4" /> Edit
                        </Button>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <Info label="First name" value={profile.first_name} />
                        <Info label="Last name" value={profile.last_name} />
                        <Info label="Email address" value={profile.email} />
                        <Info label="Phone number" value={profile.phone} />
                    </div>
                </div>

                <div className={box}>
                    <h3 className={`mb-5 ${title}`}>Verification</h3>
                    <div className="divide-y divide-gray-200 dark:divide-gray-800">
                        <Row
                            heading="Phone number"
                            text={
                                <>
                                    <span>
                                        {profile.phone || "No number yet"}
                                    </span>
                                    <Badge ok={phoneVerified}>
                                        {phoneVerified
                                            ? "Verified"
                                            : "Not verified"}
                                    </Badge>
                                </>
                            }
                            action={
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setModal("phone")}
                                >
                                    {phoneVerified ? "Change number" : "Verify"}
                                </Button>
                            }
                        />
                        <Row
                            heading="Identity (KYC)"
                            text={
                                <>
                                    <span>
                                        {phoneVerified
                                            ? "Your ID name and number."
                                            : "Verify your phone first."}
                                    </span>
                                    <Badge ok={kycLevel >= 1}>
                                        {kycLevel >= 1
                                            ? "Level 1"
                                            : "Not submitted"}
                                    </Badge>
                                </>
                            }
                            action={
                                kycLevel < 1 && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        disabled={!phoneVerified}
                                        onClick={() => setModal("kyc")}
                                    >
                                        Add details
                                    </Button>
                                )
                            }
                        />
                    </div>
                </div>

                <div className={box}>
                    <h3 className={`mb-5 ${title}`}>Security</h3>
                    <Row
                        heading="Password"
                        text={
                            hasPassword
                                ? "Change the password you sign in with."
                                : "You sign in with Google. Set a password if you want one."
                        }
                        action={
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setModal("password")}
                            >
                                {hasPassword ? "Change" : "Set password"}
                            </Button>
                        }
                    />
                </div>
            </div>

            <Modal
                open={modal === "details"}
                onClose={close}
                heading="Edit personal information"
            >
                <DetailsForm profile={profile} onDone={close} />
            </Modal>
            <Modal
                open={modal === "phone"}
                onClose={close}
                heading="Verify your phone"
            >
                <PhoneForm
                    phone={profile.phone}
                    pendingPhone={pendingPhone}
                    onDone={close}
                />
            </Modal>
            <Modal
                open={modal === "kyc"}
                onClose={close}
                heading="Verify your identity"
            >
                <KycForm profile={profile} onDone={close} />
            </Modal>
            <Modal
                open={modal === "password"}
                onClose={close}
                heading={hasPassword ? "Change password" : "Set a password"}
            >
                <PasswordForm hasPassword={hasPassword} onDone={close} />
            </Modal>
        </>
    );
}

Profile.layout = (page) => <AppLayout>{page}</AppLayout>;
