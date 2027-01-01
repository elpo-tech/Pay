import {
    BoxIcon,
    CalendarIcon,
    DollarIcon,
    LayoutGridIcon,
    PieChartIcon,
    PluginIcon,
    TableIcon,
    UserCircleIcon,
    UsersIcon,
    GearIcon,
} from "@/icons";

const icon = (Icon) => <Icon className="size-6" />;

export const navItems = [
    { icon: icon(LayoutGridIcon), key: "dashboard", path: "/dashboard" },
    { icon: icon(CalendarIcon), key: "tickets", path: "/tickets" },
    { icon: icon(BoxIcon), key: "fund", path: "/fund" },
    { icon: icon(PieChartIcon), key: "vote", path: "/vote" },
    { icon: icon(TableIcon), key: "wallet", path: "/wallet" },
    { icon: icon(UserCircleIcon), key: "userProfile", path: "/profile" },
    { icon: icon(PluginIcon), key: "admin", path: "/admin", adminOnly: true },
    {
        icon: icon(UsersIcon),
        key: "organizers",
        path: "/admin/organizers",
        adminOnly: true,
    },
    {
        icon: icon(DollarIcon),
        key: "transactions",
        path: "/admin/transactions",
        adminOnly: true,
    },
];

export const othersItems = [];
export const supportItems = [];
