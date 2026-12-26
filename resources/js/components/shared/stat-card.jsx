const tones = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
  green: "bg-green-50 text-green-600 dark:bg-green-500/15 dark:text-green-400",
  orange: "bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400",
  purple: "bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400",
};

export default function StatCard({ icon: Icon, label, value, help, tone = "blue" }) {
  return (
    <div className="flex items-start gap-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
      <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon className="size-6" />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <p className="mt-1 text-2xl font-bold break-words text-gray-800 dark:text-white/90">{value}</p>
        {help && <p className="mt-1 text-xs text-gray-400">{help}</p>}
      </div>
    </div>
  );
}
