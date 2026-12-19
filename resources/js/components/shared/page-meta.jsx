import { Head } from "@inertiajs/react";

export function PageMeta({ title, description }) {
  return (
    <Head title={title}>
      <meta name="description" content={description} />
    </Head>
  );
}
