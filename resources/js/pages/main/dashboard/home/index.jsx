import AppLayout from "@/components/layout/app-layout";
import { PageMeta } from "@/components/shared/page-meta";
import DemographicCard from "./components/demographic-card";
import EcommerceMetrics from "./components/overview";
import MonthlySalesChart from "./components/monthly-sales-chart";
import MonthlyTarget from "./components/monthly-target";
import RecentOrders from "./components/recent-orders";
import StatisticsChart from "./components/goal-chart";
export default function HomePage() {
  return (
    <>
      <PageMeta
        title="Dashboard | TailAdmin - React.js Admin Dashboard Template"
        description="This is React.js Ecommerce Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12 space-y-6 xl:col-span-7">
          <EcommerceMetrics />

          <MonthlySalesChart />
        </div>

        <div className="col-span-12 xl:col-span-5">
          <MonthlyTarget />
        </div>

        <div className="col-span-12">
          <StatisticsChart />
        </div>

        <div className="col-span-12 xl:col-span-5">
          <DemographicCard />
        </div>

        <div className="col-span-12 xl:col-span-7">
          <RecentOrders />
        </div>
      </div>
    </>
  );
}

HomePage.layout = (page) => <AppLayout>{page}</AppLayout>;
