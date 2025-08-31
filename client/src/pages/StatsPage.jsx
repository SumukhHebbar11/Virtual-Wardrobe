import { useQuery } from '@tanstack/react-query';
import { PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { clothesAPI } from '../utils/api';
import { TrendingUp, Heart, Package, AlertTriangle, BarChart3 } from 'lucide-react';
import ChartCard, { ChartGrid } from '../components/ChartCard';

const StatsPage = () => {
  const {
    data: statsData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['stats'],
    queryFn: () => clothesAPI.getStats(),
    refetchOnWindowFocus: false,
  });

  const stats = statsData?.data;

  // Colors for charts
  const COLORS = [
    '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
    '#F97316', '#06B6D4', '#84CC16', '#EC4899', '#6B7280'
  ];

  const formatCategoryData = (categoryDistribution) => {
    return categoryDistribution?.map((item, index) => ({
      name: item.category.charAt(0).toUpperCase() + item.category.slice(1),
      value: item.count,
      color: COLORS[index % COLORS.length]
    })) || [];
  };

  const formatTopWornData = (topWornItems) => {
    return topWornItems?.map((item, index) => ({
      name: item.name.length > 15 ? item.name.substring(0, 15) + '...' : item.name,
      fullName: item.name,
      wearCount: item.wearCount,
      category: item.category,
      brand: item.brand || 'Unknown'
    })) || [];
  };

  const formatMonthlyData = (monthlyWearCounts) => {
    return monthlyWearCounts?.map(item => ({
      month: item.month,
      count: item.count,
      year: item.year
    })) || [];
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const CustomBarTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{data.fullName}</p>
          <p className="text-sm text-gray-600">{data.brand} • {data.category}</p>
          <p className="text-sm text-blue-600">Worn {data.wearCount} times</p>
        </div>
      );
    }
    return null;
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <span className="ml-2 text-gray-600">Loading statistics...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="text-red-600 mb-4">Error loading statistics</div>
          <button 
            onClick={() => refetch()}
            className="form-button btn-inline"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const categoryData = formatCategoryData(stats?.categoryDistribution);
  const topWornData = formatTopWornData(stats?.topWornItems);
  const monthlyData = formatMonthlyData(stats?.monthlyWearCounts);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <BarChart3 className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">Wardrobe Statistics</h1>
        </div>
        <p className="text-gray-600">
          Insights into your clothing collection and wearing patterns
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Items</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.summary?.totalItems || 0}</p>
            </div>
            <Package className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Favourites</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.summary?.favouriteItems || 0}</p>
            </div>
            <Heart className="h-8 w-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">In Laundry</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.summary?.itemsInLaundry || 0}</p>
            </div>
            <div className="h-8 w-8 bg-yellow-100 rounded-full flex items-center justify-center">
              <div className="h-4 w-4 bg-yellow-500 rounded-full"></div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Need Repair</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.summary?.itemsNeedingRepair || 0}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Charts */}
      <ChartGrid>
        {/* Category Distribution Pie Chart */}
        <ChartCard title="Category Distribution">
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </ChartCard>

        {/* Top 10 Most Worn Items Bar Chart */}
        <ChartCard title="Most Worn Items">
          {topWornData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topWornData.slice(0, 10)} margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  fontSize={12}
                />
                <YAxis />
                <Tooltip content={<CustomBarTooltip />} />
                <Bar dataKey="wearCount" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500">
              No wear data available
            </div>
          )}
        </ChartCard>
      </ChartGrid>

      {/* Monthly Wear Trends Line Chart */}
      <div className="mt-6">
        <ChartCard title="Monthly Wear Trends (Last 12 Months)">
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={monthlyData} margin={{ left: 20, right: 20, top: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                          <p className="font-medium text-gray-900">{data.month} {data.year}</p>
                          <p className="text-sm text-blue-600">{data.count} items worn</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#3B82F6" 
                  strokeWidth={2}
                  dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, fill: '#1D4ED8' }}
                  name="Items Worn"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[400px] flex items-center justify-center text-gray-500">
              No monthly data available
            </div>
          )}
        </ChartCard>
      </div>

      {/* Additional Stats */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Facts</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Total wears recorded:</span>
              <span className="font-medium text-gray-900">{stats?.summary?.totalWears || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Most worn category:</span>
              <span className="font-medium text-gray-900 capitalize">
                {stats?.summary?.mostWornCategory || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Average wears per item:</span>
              <span className="font-medium text-gray-900">
                {stats?.summary?.totalItems > 0 
                  ? Math.round((stats?.summary?.totalWears || 0) / stats.summary.totalItems * 10) / 10
                  : 0
                }
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Wardrobe Health</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Items in good condition:</span>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-900">
                  {Math.round(((stats?.summary?.totalItems || 0) - (stats?.summary?.itemsNeedingRepair || 0)) / (stats?.summary?.totalItems || 1) * 100)}%
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Items needing attention:</span>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-900">
                  {stats?.summary?.itemsNeedingRepair || 0} items
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Items currently dirty:</span>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-900">
                  {stats?.summary?.itemsInLaundry || 0} items
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsPage;
