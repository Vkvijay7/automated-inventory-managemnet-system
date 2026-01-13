import { motion } from 'framer-motion';
import { FiPackage, FiPlus, FiMinus } from 'react-icons/fi';

const ProductCard = ({ product, onClick, showHistory = false }) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-lg shadow overflow-hidden cursor-pointer"
      onClick={onClick}
    >
      <div className="p-4">
        <div className="flex items-start">
          {product.qrCodeUrl ? (
            <img 
              src={product.qrCodeUrl} 
              alt="QR Code" 
              className="w-16 h-16 object-contain mr-4"
            />
          ) : (
            <div className="w-16 h-16 bg-gray-100 rounded flex items-center justify-center mr-4">
              <FiPackage className="text-gray-400 text-2xl" />
            </div>
          )}
          
          <div className="flex-1">
            <h3 className="font-semibold text-lg">{product.name}</h3>
            <p className="text-gray-600 text-sm">{product.category}</p>
            <p className="text-blue-600 font-medium mt-1">${product.price.toFixed(2)}</p>
          </div>
          
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${
            product.quantity > 10 ? 'bg-green-100 text-green-800' :
            product.quantity > 0 ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }`}>
            {product.quantity} in stock
          </div>
        </div>
      </div>
      
      {showHistory && product.history.length > 0 && (
        <div className="border-t border-gray-100 p-4 bg-gray-50">
          <h4 className="text-sm font-medium text-gray-500 mb-2">Recent Activity</h4>
          <ul className="space-y-2">
            {product.history.slice(0, 3).map((entry, index) => (
              <li key={index} className="flex items-center text-sm">
                <span className={`inline-block w-2 h-2 rounded-full mr-2 ${
                  entry.action === 'restock' ? 'bg-green-500' : 'bg-blue-500'
                }`}></span>
                <span className="text-gray-700">
                  {entry.action === 'restock' ? 'Restocked' : 'Sold'} {entry.quantity} units
                </span>
                <span className="text-gray-400 ml-auto text-xs">
                  {new Date(entry.date).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </motion.div>
  );
};

export default ProductCard;