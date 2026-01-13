import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getProducts, updateStock } from '../services/products';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiRefreshCw, 
  FiPlus, 
  FiMinus, 
  FiSearch, 
  FiCode,
  FiX,
  FiPackage,
  FiShoppingCart,
  FiArrowUp,
  FiArrowDown,
  FiUser
} from 'react-icons/fi';
import QrScanner from '../components/QrScanner';
import ProductCard from '../components/ProductCard';

const Dashboard = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [scanning, setScanning] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    let filtered = products;
    
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (activeTab === 'low') {
      filtered = filtered.filter(product => product.quantity < 10);
    } else if (activeTab === 'out') {
      filtered = filtered.filter(product => product.quantity === 0);
    }
    
    setFilteredProducts(filtered);
  }, [searchTerm, products, activeTab]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(data);
      setFilteredProducts(data);
    } catch (err) {
      console.error('Error fetching products:', err);
      setMessage('Failed to load products');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleScan = async (scannedData) => {
    try {
      const productId = scannedData.data;
      const product = products.find(p => p._id === productId);
      
      if (product) {
        setSelectedProduct(product);
        setScanning(false);
      } else {
        setMessage('Product not found in inventory');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      console.error('Error handling scan:', err);
      setMessage('Invalid QR code scanned');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleStockUpdate = async (action) => {
    if (!selectedProduct) return;
    
    try {
      setLoading(true);
      await updateStock(selectedProduct._id, action, quantity);
      setMessage(`Stock ${action === 'restock' ? 'restocked' : 'sold'} successfully!`);
      setSelectedProduct(null);
      await fetchProducts();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error('Error updating stock:', err);
      setMessage(err.message || 'Failed to update stock');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 md:p-8">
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
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800 bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              Inventory Dashboard
            </h1>
            <div className="flex items-center mt-2">
              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center mr-2">
                <FiUser className="text-indigo-600" />
              </div>
              <p className="text-gray-600">Welcome back, <span className="font-medium text-indigo-600">{user?.name}</span></p>
            </div>
          </div>
          
          <div className="flex space-x-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setScanning(true)}
              className="flex items-center bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-xl shadow-lg"
            >
              <FiCode className="mr-2" />
              Scan QR Code
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={fetchProducts}
              className="flex items-center bg-white hover:bg-gray-50 text-gray-800 px-4 py-2 rounded-xl shadow"
            >
              <FiRefreshCw className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </motion.button>
          </div>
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
                  <FiArrowUp className="text-green-600" />
                </div>
                <p className="text-green-800 font-medium">{message}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search and Filters */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="relative mb-4">
            <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search products by name or category..."
              className="w-full pl-12 pr-4 py-3 border-0 rounded-xl bg-white bg-opacity-70 backdrop-blur-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all duration-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex space-x-2 overflow-x-auto pb-2">
            {['all', 'low', 'out'].map((tab) => (
              <motion.button
                key={tab}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-white bg-opacity-70 text-gray-700 hover:bg-opacity-100 shadow'
                }`}
              >
                {tab === 'all' && 'All Products'}
                {tab === 'low' && 'Low Stock'}
                {tab === 'out' && 'Out of Stock'}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* QR Scanner Modal */}
        <AnimatePresence>
          {scanning && (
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
                  <h2 className="text-xl font-semibold text-gray-800">Scan Product QR Code</h2>
                  <button
                    onClick={() => setScanning(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <FiX size={24} />
                  </button>
                </div>
                
                <div className="mb-4 rounded-xl overflow-hidden">
                  <QrScanner onScan={handleScan} />
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setScanning(false)}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 rounded-xl font-medium transition-colors"
                >
                  Cancel
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Product Action Modal */}
        <AnimatePresence>
          {selectedProduct && (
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
                  <h2 className="text-xl font-semibold text-gray-800">{selectedProduct.name}</h2>
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <FiX size={24} />
                  </button>
                </div>
                
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-600">Current stock:</span>
                    <span className={`font-semibold ${
                      selectedProduct.quantity > 10 
                        ? 'text-green-600' 
                        : selectedProduct.quantity === 0 
                          ? 'text-red-600' 
                          : 'text-yellow-600'
                    }`}>
                      {selectedProduct.quantity} units
                    </span>
                  </div>
                  
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl mb-4">
                    <p className="text-sm text-gray-600 mb-2">Adjust quantity:</p>
                    <div className="flex items-center">
                      <motion.button 
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="bg-white hover:bg-gray-50 text-gray-800 p-2 rounded-l-lg shadow-sm"
                      >
                        <FiMinus />
                      </motion.button>
                      <input
                        type="number"
                        min="1"
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-16 text-center border-t border-b border-gray-200 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                      <motion.button 
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setQuantity(quantity + 1)}
                        className="bg-white hover:bg-gray-50 text-gray-800 p-2 rounded-r-lg shadow-sm"
                      >
                        <FiPlus />
                      </motion.button>
                    </div>
                  </div>
                </div>
                
                <div className="flex space-x-3">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleStockUpdate('restock')}
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white py-3 rounded-xl shadow-md disabled:opacity-50 flex items-center justify-center"
                  >
                    {loading ? (
                      <FiRefreshCw className="animate-spin mr-2" />
                    ) : (
                      <FiPackage className="mr-2" />
                    )}
                    Restock
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleStockUpdate('sale')}
                    disabled={loading || selectedProduct.quantity === 0}
                    className={`flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white py-3 rounded-xl shadow-md ${
                      loading || selectedProduct.quantity === 0 ? 'opacity-50' : ''
                    } flex items-center justify-center`}
                  >
                    {loading ? (
                      <FiRefreshCw className="animate-spin mr-2" />
                    ) : (
                      <FiShoppingCart className="mr-2" />
                    )}
                    Record Sale
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Product Grid */}
        {loading && !scanning && !selectedProduct ? (
          <div className="flex justify-center items-center h-64">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-500"
            ></motion.div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white bg-opacity-70 backdrop-blur-sm rounded-2xl p-8 text-center shadow-sm"
          >
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-indigo-50 flex items-center justify-center">
              <FiPackage className="text-indigo-500 text-3xl" />
            </div>
            <h3 className="text-xl font-medium text-gray-800 mb-2">No products found</h3>
            <p className="text-gray-600">
              {searchTerm 
                ? "Try adjusting your search query"
                : activeTab === 'all' 
                  ? "No products in inventory" 
                  : activeTab === 'low' 
                    ? "No products with low stock" 
                    : "No products out of stock"}
            </p>
          </motion.div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {filteredProducts.map((product, index) => (
              <motion.div 
                key={product._id}
                variants={itemVariants}
                custom={index}
              >
                <ProductCard 
                  product={product}
                  onClick={() => setSelectedProduct(product)}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default Dashboard;