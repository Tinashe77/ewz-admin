import { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getDashboardOverview } from '../../services/admin';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const StatCard = ({ title, value, detail, icon, color, gradientFrom, gradientTo, iconBg }) => {
  const getGradientClasses = () => {
    if (color.bg.includes('primary')) return 'from-blue-50 via-white to-indigo-50 border-blue-100 hover:border-blue-200';
    if (color.bg.includes('purple')) return 'from-purple-50 via-white to-purple-50 border-purple-100 hover:border-purple-200';
    if (color.bg.includes('green')) return 'from-emerald-50 via-white to-green-50 border-emerald-100 hover:border-emerald-200';
    if (color.bg.includes('orange')) return 'from-orange-50 via-white to-amber-50 border-orange-100 hover:border-orange-200';
    return 'from-slate-50 via-white to-gray-50 border-slate-100 hover:border-slate-200';
  };

  const getAccentGradient = () => {
    if (color.bg.includes('primary')) return 'from-blue-100/30';
    if (color.bg.includes('purple')) return 'from-purple-100/30';
    if (color.bg.includes('green')) return 'from-emerald-100/30';
    if (color.bg.includes('orange')) return 'from-orange-100/30';
    return 'from-slate-100/30';
  };

  const getIconBg = () => {
    if (color.bg.includes('primary')) return 'from-blue-500 to-indigo-600';
    if (color.bg.includes('purple')) return 'from-purple-500 to-purple-600';
    if (color.bg.includes('green')) return 'from-emerald-500 to-green-600';
    if (color.bg.includes('orange')) return 'from-orange-500 to-amber-600';
    return 'from-slate-500 to-gray-600';
  };

  return (
    <div className={`relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br ${getGradientClasses()} border shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 group`}>
      <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${getAccentGradient()} to-transparent rounded-full -mr-12 -mt-12`}></div>
      <div className="relative flex flex-col items-center text-center space-y-3">
        <div className={`w-14 h-14 bg-gradient-to-br ${getIconBg()} rounded-2xl flex items-center justify-center transition-all shadow-lg group-hover:scale-110`}>
          {icon}
        </div>
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-wide mb-1.5 text-gray-700">{title}</p>
          <h3 className="text-3xl font-extrabold text-gray-900 mb-1.5">{value}</h3>
          {detail && <p className="text-xs text-gray-600 font-medium">{detail}</p>}
        </div>
      </div>
    </div>
  );
};

const DashboardHome = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token, user } = useContext(AuthContext);

  useEffect(() => {
    if (token) {
      fetchDashboardData();
    } else {
      setError('No authentication token available');
      setLoading(false);
    }
  }, [token]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('Fetching dashboard data with token:', token ? 'Token exists' : 'No token');
      const response = await getDashboardOverview(token);
      console.log('Dashboard API response:', response);
      
      if (response.success) {
        setDashboardData(response.data);
      } else {
        setError(response.message || 'Failed to fetch dashboard data');
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setError('Failed to fetch dashboard data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount, currency) => {
    const curr = currency || dashboardData?.summary?.currency || 'USD';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: curr
    }).format(amount || 0);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center mb-4">
          <svg className="w-6 h-6 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <h3 className="text-lg font-semibold text-red-800">Error Loading Dashboard</h3>
        </div>
        <p className="text-red-700 mb-4">{error}</p>
        <div className="flex gap-4">
          <button 
            onClick={fetchDashboardData} 
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  const summary = dashboardData?.summary || {};

  // Default values if API doesn't return data
  const defaultSummary = {
    totalRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalCustomers: 0,
    activeProducts: 0,
    lowStockProducts: 0
  };

  const finalSummary = { ...defaultSummary, ...summary };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="glass-econet rounded-3xl p-8 relative overflow-hidden shadow-lg">
        <div className="absolute top-0 right-0 w-72 h-72 bg-primary-100 rounded-full -mr-36 -mt-36 opacity-20"></div>
        <div className="relative z-10 text-center">
          <h1 className="text-3xl font-bold text-primary-800 mb-2">
            Welcome back, {user?.firstName || 'Admin'}! 👋
          </h1>
          <p className="text-base text-gray-700">
            Here's what's happening with your store today.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(finalSummary.totalRevenue, finalSummary.currency)}
          detail={`Currency: ${finalSummary.currency || 'USD'}`}
          icon={
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          color={{bg: 'bg-primary-50'}}
        />

        <StatCard
          title="Total Orders"
          value={finalSummary.totalOrders || '0'}
          detail={`${finalSummary.pendingOrders || 0} pending`}
          icon={
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          }
          color={{bg: 'bg-purple-50', bgHover: 'bg-purple-100'}}
        />

        <StatCard
          title="Total Customers"
          value={finalSummary.totalCustomers || '0'}
          icon={
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          }
          color={{bg: 'bg-green-50', bgHover: 'bg-green-100'}}
        />

        <StatCard
          title="Active Products"
          value={finalSummary.activeProducts || '0'}
          detail={`${finalSummary.lowStockProducts || 0} low stock`}
          icon={
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          }
          color={{bg: 'bg-orange-50', bgHover: 'bg-orange-100'}}
        />
      </div>

      {/* Charts and Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales by Category Chart */}
        <div className="glass-econet rounded-3xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300">
          <h3 className="text-lg font-bold text-gray-900 mb-4 text-center">Sales by Category</h3>
          {dashboardData?.salesByCategory ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={Object.entries(dashboardData.salesByCategory).map(([name, value]) => ({ name, value }))}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#9ca3af" tick={{ fontSize: 12 }} />
                <YAxis stroke="#9ca3af" tick={{ fontSize: 12 }} tickFormatter={formatCurrency} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e5e7eb', 
                    borderRadius: '8px' 
                  }} 
                  formatter={(value) => formatCurrency(value)} 
                />
                <Bar dataKey="value" fill="#1e3a8a" radius={[12, 12, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              <div className="text-center">
                <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <p>No sales data available</p>
              </div>
            </div>
          )}
        </div>

        {/* Top Products */}
        <div className="glass-econet rounded-3xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300">
          <h3 className="text-lg font-bold text-gray-900 mb-4 text-center">Top Products</h3>
          {dashboardData?.topProducts?.length > 0 ? (
            <div className="space-y-3">
              {dashboardData.topProducts.slice(0, 5).map((product, index) => (
                <div key={product._id || product.id || index} className="flex items-center justify-between p-4 bg-gradient-to-r from-white to-blue-50 rounded-2xl border border-blue-100 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5">
                  <div className="flex items-center flex-1 min-w-0">
                    <span className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-800 text-white rounded-full flex items-center justify-center text-sm font-bold mr-4 flex-shrink-0 shadow-md">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                      <p className="text-xs text-gray-500">{formatCurrency(product.pricing?.sellingPrice, product.pricing?.currency)}</p>
                    </div>
                  </div>
                  <div className="text-right ml-3 flex-shrink-0">
                    <p className="text-sm font-semibold text-primary-700">{product.salesCount || 0} sold</p>
                    <p className="text-xs text-gray-500">{product.inventory?.availableStock || 0} in stock</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-500">
              <div className="text-center">
                <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <p>No product data available</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="glass-econet rounded-3xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">Recent Orders</h3>
          <Link
            to="/dashboard/orders"
            className="btn-rounded text-sm text-white bg-primary-700 hover:bg-primary-800 shadow-md"
          >
            View All →
          </Link>
        </div>

        {dashboardData?.recentOrders?.length > 0 ? (
          <div className="overflow-x-auto rounded-2xl">
            <table className="w-full text-sm text-left">
              <thead className="table-header-gradient">
                <tr>
                  <th scope="col" className="px-6 py-4 font-semibold uppercase">Order ID</th>
                  <th scope="col" className="px-6 py-4 font-semibold uppercase">Customer</th>
                  <th scope="col" className="px-6 py-4 font-semibold uppercase">Total</th>
                  <th scope="col" className="px-6 py-4 font-semibold uppercase">Status</th>
                  <th scope="col" className="px-6 py-4 font-semibold uppercase">Date</th>
                  <th scope="col" className="px-6 py-4 font-semibold uppercase">Action</th>
                </tr>
              </thead>
              <tbody>
                {dashboardData.recentOrders.map((order) => (
                  <tr key={order._id || order.id} className="bg-white border-b border-gray-100 hover:bg-blue-50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-gray-900">
                      #{order.orderNumber || order._id?.substring(0, 8) || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {order.user?.email || order.customerInfo?.email || order.customer?.email || 'Unknown'}
                    </td>
                    <td className="px-6 py-4 font-bold text-primary-700">
                      {formatCurrency(order.pricing?.total || order.total || 0, order.pricing?.currency)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-3 py-1.5 text-xs font-bold rounded-full ${
                        order.status === 'completed' ? 'bg-green-100 text-green-700 border border-green-200' :
                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-700 border border-yellow-200' :
                        order.status === 'processing' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                        order.status === 'cancelled' ? 'bg-red-100 text-red-700 border border-red-200' :
                        'bg-gray-100 text-gray-700 border border-gray-200'
                      }`}>
                        {order.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        to={`/dashboard/orders/${order._id || order.id}`}
                        className="btn-rounded inline-block px-4 py-1.5 text-xs text-primary-700 bg-primary-50 hover:bg-primary-100 border border-primary-200"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex items-center justify-center h-32 text-gray-500">
            <div className="text-center">
              <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <p>No recent orders</p>
            </div>
          </div>
        )}
      </div>

      {/* Debug Information (Remove in production) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="bg-gray-100 rounded-xl p-4 border border-gray-200">
          <details>
            <summary className="cursor-pointer font-medium text-gray-700 mb-2">
              Debug Information (Development Only)
            </summary>
            <pre className="text-xs text-gray-600 overflow-auto">
              {JSON.stringify({ 
                hasToken: !!token, 
                hasUser: !!user, 
                hasDashboardData: !!dashboardData,
                dashboardData: dashboardData 
              }, null, 2)}
            </pre>
          </details>
        </div>
      )}
    </div>
  );
};

export default DashboardHome;