import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { BellIcon } from "@/icons";
import { router, usePage } from "@inertiajs/react";

export default function NotificationDropdown() {
  const { bell } = usePage().props;
  const items = bell?.items ?? [];
  const unread = bell?.unread ?? 0;

  const handleOpenChange = (open) => {
    // Mark as read when the list is closed, so new ones stay highlighted while open.
    if (!open && unread > 0) {
      router.post("/notifications/read", {}, { preserveScroll: true, preserveState: true });
    }
  };

  return (
    <DropdownMenu onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="icon-lg" className="relative" aria-label="Notifications">
            {unread > 0 && (
              <span className="absolute -top-0.5 right-0 h-2 w-2 rounded-full bg-orange-400" />
            )}
            <BellIcon className="size-auto!" />
          </Button>
        }
      />
      <DropdownMenuContent align="end" sideOffset={12} className="w-87.5 p-3">
        <h5 className="px-3 py-2 font-semibold text-gray-800 dark:text-gray-200">Notifications</h5>
        {items.length === 0 && (
          <p className="px-3 py-4 text-sm text-gray-500">No notifications yet.</p>
        )}
        {items.map((item) => (
          <DropdownMenuItem
            key={item.id}
            className={`flex flex-col items-start gap-1 rounded-lg p-3 ${item.read ? "" : "bg-brand-50 dark:bg-white/5"}`}
          >
            <span className="text-sm font-medium text-gray-800 dark:text-white/90">{item.title}</span>
            <span className="text-sm text-gray-500">{item.message}</span>
            <span className="text-xs text-gray-400">{item.time}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}