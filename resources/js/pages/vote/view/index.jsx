import { useState } from "react";
import { Link, router, useForm } from "@inertiajs/react";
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
import ShareLink from "@/components/shared/share-link";

const card =
    "rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3";
const muted = "text-sm text-gray-500 dark:text-gray-400";
const strong = "font-semibold text-gray-800 dark:text-white/90";
const area =
    "w-full rounded-[10px] border border-gray-300 bg-white p-3 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";

// Crops the middle of a picture to the wanted size, so large phone photos upload quickly.
async function resize(file, width, height) {
    const image = await createImageBitmap(file);
    const scale = Math.max(width / image.width, height / image.height);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(
        image,
        (width - image.width * scale) / 2,
        (height - image.height * scale) / 2,
        image.width * scale,
        image.height * scale,
    );
    const blob = await new Promise((done) =>
        canvas.toBlob(done, "image/jpeg", 0.85),
    );
    return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

function NomineeDialog({ contestId, categoryId, nominee, onClose }) {
    const form = useForm({
        name: nominee?.name ?? "",
        bio: nominee?.bio ?? "",
        category_id: categoryId,
        photo: null,
    });

    const save = (e) => {
        e.preventDefault();
        const url = `/vote/${contestId}/nominees${nominee ? `/${nominee.id}` : ""}`;
        form.post(url, { preserveScroll: true, onSuccess: onClose });
    };

    const choose = async (e) => {
        const file = e.target.files[0];
        if (file) form.setData("photo", await resize(file, 800, 800));
    };

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {nominee ? "Edit Nominee" : "Add Nominee"}
                    </DialogTitle>
                </DialogHeader>
                <form onSubmit={save} className="space-y-4">
                    <Input
                        placeholder="Name"
                        aria-label="Name"
                        maxLength={80}
                        value={form.data.name}
                        onChange={(e) => form.setData("name", e.target.value)}
                    />
                    <textarea
                        rows={3}
                        placeholder="Short Bio (Optional)"
                        aria-label="Short Bio"
                        maxLength={300}
                        className={area}
                        value={form.data.bio}
                        onChange={(e) => form.setData("bio", e.target.value)}
                    />
                    <label className={`block ${muted}`}>
                        Photo (JPG Or PNG)
                        <input
                            type="file"
                            accept="image/jpeg,image/png"
                            onChange={choose}
                            className="mt-1 block w-full text-sm"
                        />
                    </label>
                    {Object.values(form.errors).map((error) => (
                        <p key={error} className="text-sm text-red-500">
                            {error}
                        </p>
                    ))}
                    <Button
                        type="submit"
                        className="w-full"
                        disabled={form.processing}
                    >
                        Save Nominee
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function Review({ contest, problems, isAdmin, needsReview }) {
    const reject = useForm({ note: "" });
    const post = (action) =>
        router.post(
            `/vote/${contest.id}/${action}`,
            {},
            { preserveScroll: true },
        );
    const { status } = contest;

    return (
        <div className={`${card} space-y-3`}>
            <h3 className={strong}>Publishing</h3>
            <p className={`${muted} capitalize`}>
                Status - {status.replace("_", " ")}
            </p>
            {status === "draft" && contest.review_note && (
                <p className="text-sm text-red-500">
                    Changes Needed: {contest.review_note}
                </p>
            )}

            {status === "draft" && (
                <>
                    {problems.map((p) => (
                        <p key={p} className="text-sm text-orange-500">
                            {p}
                        </p>
                    ))}
                    <Button
                        type="button"
                        disabled={problems.length > 0}
                        onClick={() => post("publish")}
                    >
                        {needsReview
                            ? "Submit For Approval"
                            : "Publish Contest"}
                    </Button>
                </>
            )}

            {isAdmin && status !== "draft" && (
                <div className="space-y-3 border-t border-gray-200 pt-3 dark:border-gray-800">
                    <div className="flex flex-wrap gap-2">
                        {status === "pending_review" && (
                            <Button
                                type="button"
                                onClick={() => post("approve")}
                            >
                                Approve And Publish
                            </Button>
                        )}
                        {status === "published" && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => post("pause")}
                            >
                                Pause
                            </Button>
                        )}
                        {status === "paused" && (
                            <Button
                                type="button"
                                onClick={() => post("resume")}
                            >
                                Resume
                            </Button>
                        )}
                    </div>
                    <textarea
                        rows={2}
                        placeholder="Reason For Sending Back"
                        aria-label="Reason"
                        className={area}
                        value={reject.data.note}
                        onChange={(e) => reject.setData("note", e.target.value)}
                    />
                    {reject.errors.note && (
                        <p className="text-sm text-red-500">
                            {reject.errors.note}
                        </p>
                    )}
                    <Button
                        type="button"
                        variant="outline"
                        disabled={reject.processing}
                        onClick={() =>
                            reject.post(`/vote/${contest.id}/reject`, {
                                preserveScroll: true,
                            })
                        }
                    >
                        Send Back
                    </Button>
                </div>
            )}
        </div>
    );
}

export default function ViewContest({
    contest,
    categories,
    problems,
    canEdit,
    isAdmin,
    needsReview,
}) {
    const [search, setSearch] = useState("");
    const [editing, setEditing] = useState(null); // { categoryId, nominee }
    const category = useForm({ name: "" });

    const addCategory = (e) => {
        e.preventDefault();
        category.post(`/vote/${contest.id}/categories`, {
            preserveScroll: true,
            onSuccess: () => category.reset(),
        });
    };

    const remove = (path, name) => {
        if (window.confirm(`Remove "${name}"?`))
            router.delete(`/vote/${contest.id}/${path}`, {
                preserveScroll: true,
            });
    };

    const uploadBanner = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        router.post(
            `/vote/${contest.id}/banner`,
            { banner: await resize(file, 1600, 900) },
            { preserveScroll: true },
        );
    };

    const matches = (n) =>
        `${n.name} ${n.code}`.toLowerCase().includes(search.toLowerCase());

    return (
        <>
            <PageMeta title={contest.title} description="Manage Your Contest" />
            <PageBreadcrumb pageTitle={contest.title} />

            <div className="grid items-start gap-6 xl:grid-cols-[1fr_320px]">
                <div className="space-y-6">
                    <div className={`${card} space-y-4`}>
                        {contest.banner && (
                            <img
                                src={contest.banner}
                                alt=""
                                className="aspect-video w-full rounded-xl object-cover"
                            />
                        )}
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h2 className={`text-xl ${strong}`}>
                                    {contest.title}
                                </h2>
                                <p className={muted}>
                                    {contest.opens} To {contest.closes}
                                </p>
                                <p className={`${muted} capitalize`}>
                                    {contest.mode} Voting
                                    {contest.price > 0 &&
                                        ` - KES ${contest.price} A Vote`}
                                </p>
                            </div>
                            {
                                //canEdit && (
                                <div className="flex gap-4 text-sm font-medium text-brand-500">
                                    <label className="cursor-pointer">
                                        {contest.banner
                                            ? "Change Banner"
                                            : "Add Banner"}
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png"
                                            className="sr-only"
                                            onChange={uploadBanner}
                                        />
                                    </label>
                                    <Link href={`/vote/${contest.id}/edit`}>
                                        Edit Details
                                    </Link>
                                </div>
                                // )
                            }
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <Input
                            type="search"
                            placeholder="Search Nominee Or Code"
                            aria-label="Search Nominees"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        {
                            //canEdit && (
                            <form onSubmit={addCategory} className="flex gap-2">
                                <Input
                                    placeholder="New Category, E.g. Best Dancer"
                                    aria-label="New Category"
                                    value={category.data.name}
                                    onChange={(e) =>
                                        category.setData("name", e.target.value)
                                    }
                                />
                                <Button
                                    type="submit"
                                    disabled={category.processing}
                                >
                                    Add
                                </Button>
                            </form>
                            //)
                        }
                    </div>
                    {category.errors.name && (
                        <p className="text-sm text-red-500">
                            {category.errors.name}
                        </p>
                    )}

                    {categories.map((c) => (
                        <section key={c.id} className={card}>
                            <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                <h3 className={strong}>
                                    {c.name}{" "}
                                    <span className={muted}>
                                        ({c.nominees.length})
                                    </span>
                                </h3>

                                <div className="flex gap-4 text-sm font-medium">
                                    <button
                                        type="button"
                                        className="text-brand-500"
                                        onClick={() =>
                                            setEditing({ categoryId: c.id })
                                        }
                                    >
                                        + Add Nominee
                                    </button>
                                    {canEdit && (
                                        <button
                                            type="button"
                                            className="text-red-500"
                                            onClick={() =>
                                                remove(
                                                    `categories/${c.id}`,
                                                    c.name,
                                                )
                                            }
                                        >
                                            Remove Category
                                        </button>
                                    )}
                                </div>
                            </header>
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {c.nominees.filter(matches).map((n) => (
                                    <article
                                        key={n.id}
                                        className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800"
                                    >
                                        <div className="flex aspect-square items-center justify-center bg-gray-100 text-4xl font-bold text-gray-300 dark:bg-white/5">
                                            {n.photo ? (
                                                <img
                                                    src={n.photo}
                                                    alt=""
                                                    className="size-full object-cover"
                                                />
                                            ) : (
                                                n.name[0]
                                            )}
                                        </div>
                                        <div className="space-y-1 p-3">
                                            <p className={strong}>{n.name}</p>
                                            <p className={muted}>
                                                {n.code} -{" "}
                                                {n.votes_count.toLocaleString()}{" "}
                                                Votes
                                            </p>
                                            {canEdit && (
                                                <div className="flex gap-3 text-sm font-medium">
                                                    <button
                                                        type="button"
                                                        className="text-brand-500"
                                                        onClick={() =>
                                                            setEditing({
                                                                categoryId:
                                                                    c.id,
                                                                nominee: n,
                                                            })
                                                        }
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="text-red-500"
                                                        onClick={() =>
                                                            remove(
                                                                `nominees/${n.id}`,
                                                                n.name,
                                                            )
                                                        }
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </article>
                                ))}
                            </div>
                            {c.nominees.length === 0 && (
                                <p className={muted}>No Nominees Yet.</p>
                            )}
                        </section>
                    ))}
                    {categories.length === 0 && (
                        <p className={`${card} text-center ${muted}`}>
                            Start By Adding A Category Above.
                        </p>
                    )}
                </div>

                <div className="space-y-4">
                    <div className={`${card} space-y-3`}>
                        <h3 className={strong}>Share Contest</h3>
                        {contest.status === "published" ? (
                            <ShareLink
                                link={contest.link}
                                title={`Vote In ${contest.title}`}
                            />
                        ) : (
                            <p className={muted}>
                                The Link Works Once The Contest Is Published.
                            </p>
                        )}
                    </div>
                    <Link
                        href={`/vote/${contest.id}/results`}
                        className={`${card} block font-semibold text-brand-500`}
                    >
                        Results And Vote Log ➔
                    </Link>
                    <Review
                        contest={contest}
                        problems={problems}
                        isAdmin={isAdmin}
                        needsReview={needsReview}
                    />
                </div>
            </div>

            {editing && (
                <NomineeDialog
                    contestId={contest.id}
                    {...editing}
                    onClose={() => setEditing(null)}
                />
            )}
        </>
    );
}

ViewContest.layout = (page) => <AppLayout>{page}</AppLayout>;
