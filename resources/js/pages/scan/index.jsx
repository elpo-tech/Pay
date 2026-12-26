import { Head } from "@inertiajs/react";
import axios from "axios";
import { Html5Qrcode } from "html5-qrcode";
import { useEffect, useRef, useState } from "react";

const colors = { VALID: "bg-green-600", "WRONG EVENT": "bg-amber-500", "WRONG DAY": "bg-amber-500" };

export default function Scan({ token, staff, event }) {
  const [result, setResult] = useState(null);
  const [manual, setManual] = useState("");
  const [cameraError, setCameraError] = useState(false);
  const busy = useRef(false); // stops one QR being counted twice

  const check = async (code) => {
    if (busy.current) return;
    busy.current = true;
    try {
      const { data } = await axios.post(`/scan/${token}`, { code });
      setResult(data);
    } catch {
      setResult({ result: "ERROR", message: "Could not check. Test your internet and try again." });
    }
  };

  const next = () => {
    setResult(null);
    setManual("");
    busy.current = false;
  };

  useEffect(() => {
    const scanner = new Html5Qrcode("reader");
    const started = scanner
      .start({ facingMode: "environment" }, { fps: 10, qrbox: 240 }, check, () => {})
      .then(() => true)
      .catch(() => (setCameraError(true), false));

    return () => {
      started.then((running) => running && scanner.stop());
    };
  }, []);

  return (
    <div className="mx-auto min-h-screen max-w-md space-y-4 bg-white p-4 text-gray-800 dark:bg-gray-900 dark:text-white">
      <Head title="Gate scanner">
        <meta name="robots" content="noindex" />
      </Head>
      <header>
        <h1 className="text-lg font-semibold">{event}</h1>
        <p className="text-sm text-gray-500">Scanning as {staff}</p>
      </header>

      <div id="reader" className="overflow-hidden rounded-2xl bg-gray-100 dark:bg-white/5" />
      {cameraError && <p className="text-sm text-red-500">Camera not available. Allow camera access, or type the code below.</p>}

      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (manual) check(manual); }}>
        <input value={manual} onChange={(e) => setManual(e.target.value)} placeholder="Backup code or phone"
          aria-label="Backup code or phone" className="h-12 min-w-0 flex-1 rounded-lg border border-gray-300 bg-transparent px-3 dark:border-gray-700" />
        <button className="rounded-lg bg-brand-500 px-5 font-medium text-white">Check</button>
      </form>

      {result && (
        <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 overflow-y-auto p-6 text-center text-white ${result.result === "LIST" ? "bg-gray-900" : colors[result.result] ?? "bg-red-600"}`}>
          {result.result === "LIST" ? (
            result.tickets.map((t) => (
              <button key={t.code} type="button" className="w-full rounded-lg bg-white p-3 text-gray-900"
                onClick={() => { busy.current = false; check(t.code); }}>
                {t.code} · {t.label}
              </button>
            ))
          ) : (
            <>
              <p className="text-4xl font-bold">{result.result}</p>
              <p className="text-lg">{result.message}</p>
            </>
          )}
          <button type="button" onClick={next} className="h-14 w-full rounded-xl border-2 border-white text-lg font-semibold">
            Scan next
          </button>
        </div>
      )}
    </div>
  );
}
