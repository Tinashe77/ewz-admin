import { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { getSalesReport, getPaymentReport, getInventoryReport, getCustomerReport } from '../../services/reports';

const ReportsPage = () => {
  const { token } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('sales');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Sales Report State
  const [salesReport, setSalesReport] = useState(null);
  const [salesFilters, setSalesFilters] = useState({
    startDate: '',
    endDate: '',
    groupBy: 'day',
    shopId: '',
    category: '',
  });

  // Payment Report State
  const [paymentReport, setPaymentReport] = useState(null);
  const [paymentFilters, setPaymentFilters] = useState({
    startDate: '',
    endDate: '',
  });

  // Inventory Report State
  const [inventoryReport, setInventoryReport] = useState(null);
  const [inventoryFilters, setInventoryFilters] = useState({
    shopId: '',
  });

  // Customer Report State
  const [customerReport, setCustomerReport] = useState(null);
  const [customerFilters, setCustomerFilters] = useState({
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    fetchReport();
  }, [activeTab]);

  const fetchReport = async () => {
    setLoading(true);
    setError(null);

    try {
      let response;
      switch (activeTab) {
        case 'sales':
          response = await getSalesReport(token, salesFilters);
          console.log('Sales report response:', response);
          if (response.success && response.report) {
            // API returns 'report' not 'data'
            setSalesReport(response.report);
          } else if (response.success === false) {
            setError(response.message || 'Failed to fetch sales report');
          }
          break;
        case 'payments':
          response = await getPaymentReport(token, paymentFilters);
          console.log('Payment report response:', response);
          if (response.success && response.report) {
            // API returns 'report' not 'data'
            setPaymentReport(response.report);
          } else if (response.success === false) {
            setError(response.message || 'Failed to fetch payment report');
          }
          break;
        case 'inventory':
          response = await getInventoryReport(token, inventoryFilters);
          console.log('Inventory report response:', response);
          if (response.success && response.data) {
            setInventoryReport(response.data);
          } else if (response.success === false) {
            setError(response.message || 'Failed to fetch inventory report');
          }
          break;
        case 'customers':
          response = await getCustomerReport(token, customerFilters);
          console.log('Customer report response:', response);
          if (response.success && response.data) {
            setCustomerReport(response.data);
          } else if (response.success === false) {
            setError(response.message || 'Failed to fetch customer report');
          }
          break;
        default:
          break;
      }
    } catch (err) {
      console.error('Report fetch error:', err);
      setError('Failed to fetch report: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (filterName, value) => {
    switch (activeTab) {
      case 'sales':
        setSalesFilters(prev => ({ ...prev, [filterName]: value }));
        break;
      case 'payments':
        setPaymentFilters(prev => ({ ...prev, [filterName]: value }));
        break;
      case 'inventory':
        setInventoryFilters(prev => ({ ...prev, [filterName]: value }));
        break;
      case 'customers':
        setCustomerFilters(prev => ({ ...prev, [filterName]: value }));
        break;
      default:
        break;
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const tabs = [
    { id: 'sales', name: 'Sales Report', icon: '📊' },
    { id: 'payments', name: 'Payment Report', icon: '💳' },
    { id: 'inventory', name: 'Inventory Report', icon: '📦' },
    { id: 'customers', name: 'Customer Report', icon: '👥' },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Reports</h1>
        <p className="text-gray-600 mt-2">View comprehensive business analytics and reports</p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-md mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Sales Report */}
      {activeTab === 'sales' && (
        <div>
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Filters</h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  value={salesFilters.startDate}
                  onChange={(e) => handleFilterChange('startDate', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                <input
                  type="date"
                  value={salesFilters.endDate}
                  onChange={(e) => handleFilterChange('endDate', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Group By</label>
                <select
                  value={salesFilters.groupBy}
                  onChange={(e) => handleFilterChange('groupBy', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="day">Day</option>
                  <option value="week">Week</option>
                  <option value="month">Month</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Shop ID</label>
                <input
                  type="text"
                  value={salesFilters.shopId}
                  onChange={(e) => handleFilterChange('shopId', e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <input
                  type="text"
                  value={salesFilters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
            <button
              onClick={fetchReport}
              disabled={loading}
              className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400"
            >
              {loading ? 'Loading...' : 'Generate Report'}
            </button>
          </div>

          {salesReport && (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-lg shadow-md p-6">
                  <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(salesReport.totalRevenue || 0)}
                  </p>
                </div>
                <div className="bg-white rounded-lg shadow-md p-6">
                  <p className="text-sm text-gray-600 mb-1">Total Orders</p>
                  <p className="text-2xl font-bold text-blue-600">{salesReport.totalOrders || 0}</p>
                </div>
                <div className="bg-white rounded-lg shadow-md p-6">
                  <p className="text-sm text-gray-600 mb-1">Average Order Value</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {formatCurrency(salesReport.averageOrderValue || 0)}
                  </p>
                </div>
                <div className="bg-white rounded-lg shadow-md p-6">
                  <p className="text-sm text-gray-600 mb-1">Total Items</p>
                  <p className="text-2xl font-bold text-indigo-600">{salesReport.totalItems || 0}</p>
                </div>
              </div>

              {/* Breakdown Table */}
              {salesReport.breakdown && salesReport.breakdown.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                  <h3 className="text-lg font-semibold mb-4">Sales Breakdown</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="table-header-gradient text-left">
                          <th className="px-4 py-4 text-sm font-semibold">Date</th>
                          <th className="px-4 py-4 text-sm font-semibold">Revenue</th>
                          <th className="px-4 py-4 text-sm font-semibold">Orders</th>
                          <th className="px-4 py-4 text-sm font-semibold">Items</th>
                        </tr>
                      </thead>
                      <tbody>
                        {salesReport.breakdown.map((item, index) => (
                          <tr key={index} className="border-b hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm">{formatDate(item.date)}</td>
                            <td className="px-4 py-3 text-sm font-medium">{formatCurrency(item.revenue)}</td>
                            <td className="px-4 py-3 text-sm">{item.orders}</td>
                            <td className="px-4 py-3 text-sm">{item.items}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Top Products */}
              {salesReport.topProducts && salesReport.topProducts.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold mb-4">Top Products</h3>
                  <div className="space-y-3">
                    {salesReport.topProducts.map((product, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-sm text-gray-600">{product.sales} sales</p>
                        </div>
                        <p className="font-bold text-green-600">{formatCurrency(product.revenue)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Payment Report */}
      {activeTab === 'payments' && (
        <div>
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Filters</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  value={paymentFilters.startDate}
                  onChange={(e) => handleFilterChange('startDate', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                <input
                  type="date"
                  value={paymentFilters.endDate}
                  onChange={(e) => handleFilterChange('endDate', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
            <button
              onClick={fetchReport}
              disabled={loading}
              className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400"
            >
              {loading ? 'Loading...' : 'Generate Report'}
            </button>
          </div>

          {paymentReport && (
            <>
              {/* Payment Status Breakdown */}
              {paymentReport.byStatus && paymentReport.byStatus.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                  <h3 className="text-lg font-semibold mb-4">Payments by Status</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {paymentReport.byStatus.map((status, index) => {
                      const getStatusColor = (statusId) => {
                        if (statusId === 'completed') return 'bg-green-50 border-green-200';
                        if (statusId === 'failed') return 'bg-red-50 border-red-200';
                        if (statusId === 'pending') return 'bg-yellow-50 border-yellow-200';
                        return 'bg-gray-50 border-gray-200';
                      };

                      const getStatusTextColor = (statusId) => {
                        if (statusId === 'completed') return 'text-green-700';
                        if (statusId === 'failed') return 'text-red-700';
                        if (statusId === 'pending') return 'text-yellow-700';
                        return 'text-gray-700';
                      };

                      return (
                        <div key={index} className={`border-2 rounded-lg p-6 ${getStatusColor(status._id)}`}>
                          <p className="text-sm text-gray-600 mb-1 capitalize">{status._id} Payments</p>
                          <p className={`text-3xl font-bold mb-2 ${getStatusTextColor(status._id)}`}>
                            {status.count}
                          </p>
                          <p className="text-lg font-semibold text-gray-700">
                            {formatCurrency(status.total || 0)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Summary */}
              {paymentReport.byStatus && paymentReport.byStatus.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold mb-4">Summary</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Total Payments</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {paymentReport.byStatus.reduce((sum, s) => sum + s.count, 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                      <p className="text-2xl font-bold text-green-600">
                        {formatCurrency(paymentReport.byStatus.reduce((sum, s) => sum + (s.total || 0), 0))}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Inventory Report */}
      {activeTab === 'inventory' && (
        <div>
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Filters</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Shop ID</label>
                <input
                  type="text"
                  value={inventoryFilters.shopId}
                  onChange={(e) => handleFilterChange('shopId', e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
            <button
              onClick={fetchReport}
              disabled={loading}
              className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400"
            >
              {loading ? 'Loading...' : 'Generate Report'}
            </button>
          </div>

          {inventoryReport && (
            <>
              {/* Summary Cards */}
              {inventoryReport.summary && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <p className="text-sm text-gray-600 mb-1">Total Products</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {inventoryReport.summary.totalProducts || 0}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <p className="text-sm text-gray-600 mb-1">Total Stock</p>
                    <p className="text-2xl font-bold text-green-600">
                      {inventoryReport.summary.totalStock || 0}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <p className="text-sm text-gray-600 mb-1">Low Stock Items</p>
                    <p className="text-2xl font-bold text-yellow-600">
                      {inventoryReport.summary.lowStockCount || 0}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <p className="text-sm text-gray-600 mb-1">Out of Stock</p>
                    <p className="text-2xl font-bold text-red-600">
                      {inventoryReport.summary.outOfStockCount || 0}
                    </p>
                  </div>
                </div>
              )}

              {/* Category Breakdown */}
              {inventoryReport.categoryBreakdown && inventoryReport.categoryBreakdown.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                  <h3 className="text-lg font-semibold mb-4">Inventory by Category</h3>
                  <div className="space-y-3">
                    {inventoryReport.categoryBreakdown.map((category, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium">{category._id}</p>
                          <p className="text-sm text-gray-600">{category.productCount} products</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-green-600">{formatCurrency((category.totalValue || 0) / 100)}</p>
                          <p className="text-sm text-gray-600">{category.totalStock} units</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Low Stock Products */}
              {inventoryReport.lowStockProducts && inventoryReport.lowStockProducts.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                  <h3 className="text-lg font-semibold mb-4 text-yellow-700">Low Stock Products</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="table-header-gradient text-left">
                          <th className="px-4 py-4 text-sm font-semibold">Product</th>
                          <th className="px-4 py-4 text-sm font-semibold">SKU</th>
                          <th className="px-4 py-4 text-sm font-semibold">Brand</th>
                          <th className="px-4 py-4 text-sm font-semibold">Stock</th>
                          <th className="px-4 py-4 text-sm font-semibold">Threshold</th>
                        </tr>
                      </thead>
                      <tbody>
                        {inventoryReport.lowStockProducts.map((product, index) => (
                          <tr key={index} className="border-b hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm font-medium">{product.name}</td>
                            <td className="px-4 py-3 text-sm font-mono">{product.sku}</td>
                            <td className="px-4 py-3 text-sm">{product.brand || 'N/A'}</td>
                            <td className="px-4 py-3 text-sm text-yellow-600 font-medium">
                              {product.inventory?.availableStock || 0}
                            </td>
                            <td className="px-4 py-3 text-sm">{product.inventory?.lowStockThreshold || 0}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Out of Stock Products */}
              {inventoryReport.outOfStockProducts && inventoryReport.outOfStockProducts.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold mb-4 text-red-700">Out of Stock Products</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="table-header-gradient text-left">
                          <th className="px-4 py-4 text-sm font-semibold">Product</th>
                          <th className="px-4 py-4 text-sm font-semibold">SKU</th>
                          <th className="px-4 py-4 text-sm font-semibold">Brand</th>
                          <th className="px-4 py-4 text-sm font-semibold">Selling Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {inventoryReport.outOfStockProducts.map((product, index) => (
                          <tr key={index} className="border-b hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm font-medium">{product.name}</td>
                            <td className="px-4 py-3 text-sm font-mono">{product.sku}</td>
                            <td className="px-4 py-3 text-sm">{product.brand || 'N/A'}</td>
                            <td className="px-4 py-3 text-sm font-medium">
                              {formatCurrency((product.pricing?.sellingPrice || 0) / 100)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Customer Report */}
      {activeTab === 'customers' && (
        <div>
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Filters</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  value={customerFilters.startDate}
                  onChange={(e) => handleFilterChange('startDate', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                <input
                  type="date"
                  value={customerFilters.endDate}
                  onChange={(e) => handleFilterChange('endDate', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
            <button
              onClick={fetchReport}
              disabled={loading}
              className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400"
            >
              {loading ? 'Loading...' : 'Generate Report'}
            </button>
          </div>

          {customerReport && (
            <>
              {/* Summary Cards */}
              {customerReport.summary && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <p className="text-sm text-gray-600 mb-1">Total Customers</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {customerReport.summary.totalCustomers || 0}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <p className="text-sm text-gray-600 mb-1">Active Customers</p>
                    <p className="text-2xl font-bold text-green-600">
                      {customerReport.summary.activeCustomers || 0}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <p className="text-sm text-gray-600 mb-1">New Customers</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {customerReport.summary.newCustomers || 0}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <p className="text-sm text-gray-600 mb-1">Inactive Customers</p>
                    <p className="text-2xl font-bold text-gray-600">
                      {customerReport.summary.inactiveCustomers || 0}
                    </p>
                  </div>
                </div>
              )}

              {/* Top Customers */}
              {customerReport.topCustomers && customerReport.topCustomers.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                  <h3 className="text-lg font-semibold mb-4">Top Customers</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="table-header-gradient text-left">
                          <th className="px-4 py-4 text-sm font-semibold">Customer</th>
                          <th className="px-4 py-4 text-sm font-semibold">Email</th>
                          <th className="px-4 py-4 text-sm font-semibold">Phone</th>
                          <th className="px-4 py-4 text-sm font-semibold">Orders</th>
                          <th className="px-4 py-4 text-sm font-semibold">Total Spent</th>
                          <th className="px-4 py-4 text-sm font-semibold">Avg Order</th>
                        </tr>
                      </thead>
                      <tbody>
                        {customerReport.topCustomers.map((customer, index) => (
                          <tr key={index} className="border-b hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm font-medium">{customer.username}</td>
                            <td className="px-4 py-3 text-sm">{customer.email}</td>
                            <td className="px-4 py-3 text-sm">{customer.phone || 'N/A'}</td>
                            <td className="px-4 py-3 text-sm">{customer.totalOrders}</td>
                            <td className="px-4 py-3 text-sm font-bold text-green-600">
                              {formatCurrency((customer.totalSpent || 0) / 100)}
                            </td>
                            <td className="px-4 py-3 text-sm">
                              {formatCurrency((customer.averageOrderValue || 0) / 100)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Customer Segmentation */}
              {customerReport.customerSegmentation && customerReport.customerSegmentation.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                  <h3 className="text-lg font-semibold mb-4">Customer Segmentation by Spending</h3>
                  <div className="space-y-3">
                    {customerReport.customerSegmentation.map((segment, index) => {
                      const getRangeLabel = (id) => {
                        if (id === 0) return '$0 - $99 (New/Low-value)';
                        if (id === 100) return '$100 - $499 (Regular)';
                        if (id === 500) return '$500 - $999 (Good)';
                        if (id === 1000) return '$1,000 - $4,999 (High-value)';
                        if (id === 5000) return '$5,000 - $9,999 (VIP)';
                        if (id === 10000) return '$10,000+ (Premium)';
                        return 'Unknown';
                      };

                      return (
                        <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium">{getRangeLabel(segment._id)}</p>
                          </div>
                          <p className="text-lg font-bold text-blue-600">{segment.count} customers</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Role Distribution */}
              {customerReport.roleDistribution && customerReport.roleDistribution.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold mb-4">User Roles Distribution</h3>
                  <div className="space-y-3">
                    {customerReport.roleDistribution.map((role, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium capitalize">{role._id}</p>
                        </div>
                        <p className="text-lg font-bold text-indigo-600">{role.count}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
