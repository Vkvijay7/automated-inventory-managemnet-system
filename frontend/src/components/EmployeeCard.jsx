import { motion } from 'framer-motion';
import { FiUser, FiMail, FiTrash2 } from 'react-icons/fi';

const EmployeeCard = ({ employee, onDelete }) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-lg shadow overflow-hidden"
    >
      <div className="p-4">
        <div className="flex items-start">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
            <FiUser className="text-blue-600 text-xl" />
          </div>
          
          <div className="flex-1">
            <h3 className="font-semibold text-lg">{employee.name}</h3>
            <div className="flex items-center text-gray-600 text-sm mt-1">
              <FiMail className="mr-1" />
              <span>{employee.email}</span>
            </div>
          </div>
          
          <button
            onClick={() => onDelete(employee._id)}
            className="text-red-500 hover:text-red-700 p-2"
            title="Delete employee"
          >
            <FiTrash2 />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default EmployeeCard;