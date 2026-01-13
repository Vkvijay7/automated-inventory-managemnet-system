import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getProducts, getTopProducts,getRestockRecommendations } from '../services/products';
import { getEmployees, addEmployee, deleteEmployee } from '../services/employees';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiRefreshCw, 
  FiTrash2, 
  FiUserPlus, 
  FiTrendingUp, 
  FiPackage,
  FiUsers,
  FiBarChart2,
  FiX,
  FiCheck,
  FiAlertTriangle,
  FiBox, 
  FiBarChart
} from 'react-icons/fi';
import ProductCard from '../components/ProductCard';
import EmployeeCard from '../components/EmployeeCard';
import AddEmployeeModal from '../components/AddEmployeeModal';
import Chart from 'react-apexcharts';

const ManagerDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [message, setMessage] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    if (activeTab === 'products') {
      fetchProducts();
    } else if (activeTab === 'employees') {
      fetchEmployees();
    } else if (activeTab === 'analytics') {
      fetchTopProducts();
    } else if (activeTab === 'recommendations') {
      fetchRecommendations();
    }
  }, [activeTab]);

  // Add this new fetch function
  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const data = await getRestockRecommendations();
      setRecommendations(data);
    } catch (err) {
      console.error('Error fetching recommendations:', err);
      setMessage('Failed to load recommendations');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(data);
      console.log(data)
    } catch (err) {
      console.error('Error fetching products:', err);
      setMessage('Failed to load products');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const data = await getEmployees();
      setEmployees(data);
    } catch (err) {
      console.error('Error fetching employees:', err);
      setMessage('Failed to load employees');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const fetchTopProducts = async () => {
    try {
      setLoading(true);
      const data = await getTopProducts();
      setTopProducts(data);
    } catch (err) {
      console.error('Error fetching top products:', err);
      setMessage('Failed to load analytics');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmployee = async (employeeData) => {
    try {
      setLoading(true);
      const newEmployee = await addEmployee(employeeData);
      setEmployees([...employees, newEmployee]);
      setShowAddEmployee(false);
      setMessage('Employee added successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error('Error adding employee:', err);
      setMessage(err.message || 'Failed to add employee');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEmployee = async (id) => {
    try {
      setLoading(true);
      await deleteEmployee(id);
      setEmployees(employees.filter(emp => emp._id !== id));
      setConfirmDelete(null);
      setMessage('Employee deleted successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error('Error deleting employee:', err);
      setMessage(err.message || 'Failed to delete employee');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const chartOptions = {
    options: {
      chart: {
        type: 'bar',
        height: 350,
        toolbar: {
          show: false
        },
        fontFamily: 'Inter, sans-serif',
      },
      plotOptions: {
        bar: {
          borderRadius: 8,
          horizontal: true,
          distributed: true,
        }
      },
      dataLabels: {
        enabled: false
      },
      xaxis: {
        categories: topProducts.map(p => p.name),
        labels: {
          style: {
            colors: '#6B7280',
            fontSize: '12px',
          }
        },
        axisBorder: {
          show: false
        },
        axisTicks: {
          show: false
        }
      },
      yaxis: {
        labels: {
          style: {
            colors: '#6B7280',
            fontSize: '12px',
          }
        }
      },
      grid: {
        borderColor: '#F3F4F6',
        strokeDashArray: 4,
      },
      colors: ['#6366F1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981'],
      tooltip: {
        theme: 'light',
        style: {
          fontSize: '12px',
        }
      }
    },
    series: [{
      name: 'Units Sold',
      data: topProducts.map(p => p.totalSold)
    }]
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100
      }
    }
  };

  const tabs = [
    { id: 'products', icon: <FiPackage />, label: 'Products' },
    { id: 'employees', icon: <FiUsers />, label: 'Employees' },
    { id: 'recommendations', icon: <FiBox />, label: 'Recommendations' },
    { id: 'analytics', icon: <FiBarChart2 />, label: 'Analytics' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-indigo-50 p-4 md:p-8">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header Section */}
        <motion.div 
          className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div className="mb-4 md:mb-0">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800 bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
              Manager Dashboard
            </h1>
            <p className="text-gray-600 mt-2">Welcome back, <span className="font-medium text-indigo-600">{user?.name}</span></p>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              if (activeTab === 'products') fetchProducts();
              else if (activeTab === 'employees') fetchEmployees();
              else if (activeTab === 'analytics') fetchTopProducts();
            }}
            className="flex items-center bg-white hover:bg-gray-50 text-gray-800 px-4 py-2 rounded-xl shadow"
          >
            <FiRefreshCw className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </motion.button>
        </motion.div>

        {/* Notification */}
        <AnimatePresence>
          {message && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6 p-4 rounded-xl shadow-md"
              style={{
                background: 'rgba(255, 255, 255, 0.7)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)'
              }}
            >
              <div className="flex items-center">
                <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center mr-3">
                  <FiCheck className="text-green-600" />
                </div>
                <p className="text-green-800 font-medium">{message}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Tabs */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex space-x-1 bg-white/70 backdrop-blur-sm rounded-xl p-1 shadow-sm">
            {[
              { id: 'products', icon: <FiPackage />, label: 'Products' },
              { id: 'employees', icon: <FiUsers />, label: 'Employees' },
              { id: 'analytics', icon: <FiBarChart2 />, label: 'Analytics' },
              { id: 'recommendations', icon: <FiBarChart />, label: 'Recommendations' }
            ].map((tab) => (
              <motion.button
                key={tab.id}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium flex items-center justify-center transition-colors ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Main Content */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-500"
            ></motion.div>
          </div>
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Products Tab */}
            {activeTab === 'products' && (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                {products.length > 0 ? (
                  products.map((product, index) => (
                    <motion.div 
                      key={product._id}
                      variants={itemVariants}
                      custom={index}
                    >
                      <ProductCard 
                        product={product}
                        showHistory
                      />
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-full bg-white/70 backdrop-blur-sm rounded-2xl p-8 text-center shadow-sm">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-indigo-50 flex items-center justify-center">
                      <FiPackage className="text-indigo-500 text-3xl" />
                    </div>
                    <h3 className="text-xl font-medium text-gray-800 mb-2">No products found</h3>
                    <p className="text-gray-600">Add products to get started with inventory management</p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Employees Tab */}
            {activeTab === 'employees' && (
              <div>
                <div className="flex justify-end mb-6">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowAddEmployee(true)}
                    className="flex items-center bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-4 py-3 rounded-xl shadow-lg"
                  >
                    <FiUserPlus className="mr-2" />
                    Add Employee
                  </motion.button>
                </div>
                
                {employees.length > 0 ? (
                  <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                  >
                    {employees.map((employee, index) => (
                      <motion.div 
                        key={employee._id}
                        variants={itemVariants}
                        custom={index}
                      >
                        <EmployeeCard 
                          employee={employee}
                          onDelete={() => setConfirmDelete(employee._id)}
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                ) : (
                  <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 text-center shadow-sm">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-indigo-50 flex items-center justify-center">
                      <FiUsers className="text-indigo-500 text-3xl" />
                    </div>
                    <h3 className="text-xl font-medium text-gray-800 mb-2">No employees found</h3>
                    <p className="text-gray-600">Add employees to manage your inventory team</p>
                  </div>
                )}
              </div>
            )}

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Sales Analytics</h2>
                
                {topProducts.length > 0 ? (
                  <>
                    <div 
                      className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-sm p-6 mb-8"
                      style={{
                        border: '1px solid rgba(255, 255, 255, 0.3)'
                      }}
                    >
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Selling Products</h3>
                      <Chart
                        options={chartOptions.options}
                        series={chartOptions.series}
                        type="bar"
                        height={350}
                      />
                    </div>

                    <h3 className="text-xl font-semibold text-gray-800 mb-4">Product Performance</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {topProducts.map((product, index) => (
                        <motion.div 
                          key={product._id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-sm p-6 hover:shadow-md transition-shadow"
                          style={{
                            border: '1px solid rgba(255, 255, 255, 0.3)'
                          }}
                        >
                          <div className="flex items-start mb-4">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center mr-3" 
                              style={{
                                background: `linear-gradient(135deg, ${chartOptions.options.colors[index % chartOptions.options.colors.length]} 0%, ${chartOptions.options.colors[(index + 2) % chartOptions.options.colors.length]} 100%)`
                              }}
                            >
                              <span className="text-white font-bold">{index + 1}</span>
                            </div>
                            <div>
                              <h4 className="text-lg font-semibold text-gray-800">{product.name}</h4>
                              <p className="text-gray-600 text-sm">Category: {product.category}</p>
                            </div>
                          </div>
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="text-sm text-gray-500">Total Sold</p>
                              <p className="text-2xl font-bold text-indigo-600">{product.totalSold}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-gray-500">Current Stock</p>
                              <p className={`text-xl font-semibold ${
                                product.quantity > 10 
                                  ? 'text-green-600' 
                                  : product.quantity === 0 
                                    ? 'text-red-600' 
                                    : 'text-yellow-600'
                              }`}>
                                {product.quantity}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 text-center shadow-sm">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-indigo-50 flex items-center justify-center">
                      <FiBarChart2 className="text-indigo-500 text-3xl" />
                    </div>
                    <h3 className="text-xl font-medium text-gray-800 mb-2">No sales data available</h3>
                    <p className="text-gray-600">Sales analytics will appear here once products are sold</p>
                  </div>
                )}
              </div>
            )}
            {activeTab === 'recommendations' && (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Restock Recommendations</h2>
      
      {recommendations.length > 0 ? (
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-sm overflow-hidden">
          <div className="grid grid-cols-12 gap-4 p-6 bg-gray-50 border-b border-gray-200">
            <div className="col-span-4 font-medium text-gray-700">Product</div>
            <div className="col-span-2 font-medium text-gray-700 text-center">Current Stock</div>
            <div className="col-span-2 font-medium text-gray-700 text-center">Daily Sales</div>
            <div className="col-span-2 font-medium text-gray-700 text-center">Days Left</div>
            <div className="col-span-2 font-medium text-gray-700 text-center">Restock Qty</div>
          </div>
          
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {recommendations.map((rec, index) => (
              <motion.div
                key={rec._id}
                variants={itemVariants}
                custom={index}
                className="grid grid-cols-12 gap-4 p-6 border-b border-gray-100 hover:bg-gray-50/50 transition-colors"
              >
                <div className="col-span-4 flex items-center">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center mr-3">
                    <FiPackage className="text-indigo-500" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-800">{rec.name}</h4>
                    <p className="text-sm text-gray-500">{rec.category}</p>
                  </div>
                </div>
                
                <div className="col-span-2 flex items-center justify-center">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    rec.currentStock === 0 ? 'bg-red-100 text-red-800' :
                    rec.currentStock < 5 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {rec.currentStock}
                  </span>
                </div>
                
                <div className="col-span-2 flex items-center justify-center">
                  <span className="text-gray-700 font-medium">
                    {rec.avgDailySales.toFixed(1)}
                  </span>
                </div>
                
                <div className="col-span-2 flex items-center justify-center">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    rec.daysOfInventory < 3 ? 'bg-red-100 text-red-800' :
                    rec.daysOfInventory < 7 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {rec.daysOfInventory.toFixed(1)}
                  </span>
                </div>
                
                <div className="col-span-2 flex items-center justify-center">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    rec.priority === 'high' ? 'bg-red-100 text-red-800' :
                    rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {rec.suggestedRestock}
                  </span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      ) : (
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 text-center shadow-sm">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-indigo-50 flex items-center justify-center">
            <FiBox className="text-indigo-500 text-3xl" />
          </div>
          <h3 className="text-xl font-medium text-gray-800 mb-2">No recommendations available</h3>
          <p className="text-gray-600">Recommendations will appear here based on sales data and inventory levels</p>
        </div>
      )}
    </div>
  )}
          </motion.div>
        )}

        {/* Add Employee Modal */}
        <AnimatePresence>
          {showAddEmployee && (
            <AddEmployeeModal
              onClose={() => setShowAddEmployee(false)}
              onSubmit={handleAddEmployee}
              loading={loading}
            />
          )}
        </AnimatePresence>

        {/* Delete Confirmation Modal */}
        <AnimatePresence>
          {confirmDelete && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl"
                style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  backdropFilter: 'blur(20px)'
                }}
              >
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-gray-800">Confirm Deletion</h2>
                  <button
                    onClick={() => setConfirmDelete(null)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <FiX size={24} />
                  </button>
                </div>
                
                <div className="mb-6">
                  <div className="flex items-center mb-4">
                    <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center mr-3">
                      <FiAlertTriangle className="text-red-600" />
                    </div>
                    <p className="text-gray-700">Are you sure you want to delete this employee? This action cannot be undone.</p>
                  </div>
                </div>
                
                <div className="flex space-x-3">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setConfirmDelete(null)}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 rounded-xl font-medium transition-colors"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleDeleteEmployee(confirmDelete)}
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white py-3 rounded-xl font-medium shadow-md disabled:opacity-50 flex items-center justify-center"
                  >
                    {loading ? (
                      <FiRefreshCw className="animate-spin mr-2" />
                    ) : (
                      <FiTrash2 className="mr-2" />
                    )}
                    Delete
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default ManagerDashboard;