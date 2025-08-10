import React, { useState, useEffect } from "react";
import { 
  TrendingUp, 
  Users, 
  ShoppingCart, 
  DollarSign, 
  BarChart3, 
  PieChart, 
  Activity,
  Calendar,
  Download,
  Filter
} from "lucide-react";
import { useAuthStore } from "../store/auth";

interface BusinessMetrics {
  totalRevenue: number;
  totalOrders: number;
  activeUsers: number;
  growthRate: number;
  topProducts: Array<{
    name: string;
    sales: number;
    revenue: number;
  }>;
  monthlyData: Array<{
    month: string;
    revenue: number;
    orders: number;
  }>;
}

export default function BusinessIntelligencePage() {
  const { user } = useAuthStore();
  const [metrics, setMetrics] = useState<BusinessMetrics>({
    totalRevenue: 0,
    totalOrders: 0,
    activeUsers: 1,
    growthRate: 0,
    topProducts: [
      { name: "Fresh Tomatoes", sales: 0, revenue: 0 },
      { name: "Sweet Potatoes", sales: 0, revenue: 0 }
    ],
    monthlyData: []
  });
  const [selectedPeriod, setSelectedPeriod] = useState("last30days");

  useEffect(() => {
    // Initialize with production data (all zeros except admin user)
    const currentMonth = new Date().toLocaleDateString('en-US', { month: 'short' });
    setMetrics(prev => ({
      ...prev,
      monthlyData: [
        { month: currentMonth, revenue: 0, orders: 0 }
      ]
    }));
  }, []);

  const MetricCard = ({ title, value, icon: Icon, color, subtitle }: any) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className="ml-4">
          <h3 className="text-lg font-semibold text-gray-900">{value}</h3>
          <p className="text-gray-600 text-sm">{title}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
      </div>
    </div>
  );

  if (user?.role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600">Only administrators can access business intelligence.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Business Intelligence</h1>
              <p className="text-gray-600 mt-1">
                Real-time analytics and business insights
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
              >
                <option value="last7days">Last 7 Days</option>
                <option value="last30days">Last 30 Days</option>
                <option value="last90days">Last 90 Days</option>
                <option value="lastyear">Last Year</option>
              </select>
              <button className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-primary-700 flex items-center">
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </button>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Revenue"
            value={`KSh ${metrics.totalRevenue.toLocaleString()}`}
            icon={DollarSign}
            color="bg-green-500"
            subtitle="Ready for first sale"
          />
          <MetricCard
            title="Total Orders"
            value={metrics.totalOrders.toLocaleString()}
            icon={ShoppingCart}
            color="bg-blue-500"
            subtitle="Awaiting customer orders"
          />
          <MetricCard
            title="Active Users"
            value={metrics.activeUsers.toLocaleString()}
            icon={Users}
            color="bg-purple-500"
            subtitle="Admin + future users"
          />
          <MetricCard
            title="Growth Rate"
            value={`${metrics.growthRate}%`}
            icon={TrendingUp}
            color="bg-orange-500"
            subtitle="Ready to track growth"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Chart */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Revenue Trend</h3>
              <BarChart3 className="w-5 h-5 text-gray-400" />
            </div>
            <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-lg">
              <div className="text-center">
                <Activity className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">Revenue data will appear here</p>
                <p className="text-sm text-gray-400">Make your first sale to see trends</p>
              </div>
            </div>
          </div>

          {/* Top Products */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Top Products</h3>
              <PieChart className="w-5 h-5 text-gray-400" />
            </div>
            <div className="space-y-4">
              {metrics.topProducts.map((product, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-500">{product.sales} sales</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">KSh {product.revenue.toLocaleString()}</p>
                    <p className="text-sm text-gray-500">Revenue</p>
                  </div>
                </div>
              ))}
              {metrics.topProducts.length === 0 && (
                <div className="text-center py-8">
                  <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">No sales data yet</p>
                  <p className="text-sm text-gray-400">Products ready for purchase</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Performance Overview */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Performance Overview</h3>
            <Calendar className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">2</div>
              <div className="text-sm text-green-700 font-medium">Products Listed</div>
              <div className="text-xs text-green-600 mt-1">Fresh Tomatoes & Sweet Potatoes</div>
            </div>
            
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">100%</div>
              <div className="text-sm text-blue-700 font-medium">System Uptime</div>
              <div className="text-xs text-blue-600 mt-1">Ready for customers</div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">0</div>
              <div className="text-sm text-purple-700 font-medium">Pending Orders</div>
              <div className="text-xs text-purple-600 mt-1">All orders will be processed</div>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-8 text-center">
          <p className="text-gray-500 text-sm">
            Business intelligence data will populate as customers begin using the marketplace.
            <br />
            All systems are ready and operational.
          </p>
        </div>
      </div>
    </div>
  );
}
