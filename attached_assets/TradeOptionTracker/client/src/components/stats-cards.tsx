import { useQuery } from "@tanstack/react-query";
import { BarChart3, ArrowUp, Clock, Percent } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";

export default function StatsCards() {
  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
    queryFn: api.getStats,
  });

  const statsData = [
    {
      title: "Total Trades",
      value: stats?.totalTrades || 0,
      icon: BarChart3,
      bgColor: "bg-blue-100",
      iconColor: "text-primary-blue",
    },
    {
      title: "Successful",
      value: stats?.successfulTrades || 0,
      icon: ArrowUp,
      bgColor: "bg-green-100",
      iconColor: "text-trading-green",
    },
    {
      title: "Pending",
      value: stats?.pendingTrades || 0,
      icon: Clock,
      bgColor: "bg-yellow-100",
      iconColor: "text-yellow-600",
    },
    {
      title: "Win Rate",
      value: `${stats?.winRate || 0}%`,
      icon: Percent,
      bgColor: "bg-green-100",
      iconColor: "text-trading-green",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
      {statsData.map((stat) => (
        <Card key={stat.title} className="bg-white shadow-sm border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className={`p-3 rounded-full ${stat.bgColor}`}>
                <stat.icon className={`${stat.iconColor} text-xl h-6 w-6`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
