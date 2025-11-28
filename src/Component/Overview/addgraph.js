// import React, { useState } from 'react';
// import { Plus, X } from 'lucide-react';

// const AddGraph = ({ onSubmit }) => {
//   const [formData, setFormData] = useState({
//     Railway: 120,
//     Education: 90,
//     Healthcare: 80,
//     Defense: 70,
//     Infrastructure: 60,
//     Agriculture: 50,
//     Technology: 40,
//     Energy: 30,
//     Environment: 20,
//   });

//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [newSector, setNewSector] = useState('');
//   const [newCost, setNewCost] = useState('');

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prevData) => ({
//       ...prevData,
//       [name]: Number(value),
//     }));
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     alert('Form submitted successfully!');
//     onSubmit(formData);
//   };

//   const handleAddSector = () => {
//     if (newSector && newCost) {
//       setFormData((prevData) => ({
//         ...prevData,
//         [newSector]: Number(newCost),
//       }));
//       setIsModalOpen(false);
//       setNewSector('');
//       setNewCost('');
//       alert('Sector added successfully!');
//     }
//   };

//   const handleRemoveSector = (sector) => {
//     const updatedData = { ...formData };
//     delete updatedData[sector];
//     setFormData(updatedData);
//   };

//   return (
//     <div className="p-6 max-w-3xl mx-auto bg-gray-800 text-white rounded-lg shadow-md">
//       <h2 className="text-center text-2xl font-bold mb-4">Add or Edit Graph Data</h2>

//       {/* Add Sector Button at the Top */}
//       <div className="flex items-center justify-center gap-4 mb-6">
//         <button
//           onClick={() => setIsModalOpen(true)}
//           className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
//         >
//           <Plus /> Add Sector
//         </button>
//       </div>

//       <form className="grid grid-cols-2 gap-4">
//         {Object.entries(formData).map(([sector, value]) => (
//           <div key={sector} className="relative flex flex-col border border-gray-600 rounded-md p-2">
//             <label className="font-medium">{sector}</label>
//             <input
//               type="number"
//               name={sector}
//               value={value}
//               onChange={handleChange}
//               className="p-2 rounded-md bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
//             />
//             <button
//               type="button"
//               onClick={() => handleRemoveSector(sector)}
//               className="absolute -top-3 -right-3 text-red-500 hover:text-red-600"
//             >
//               <X size={20} />
//             </button>
//           </div>
//         ))}

//         {/* Submit Button at the Bottom Center */}
//         <div className="col-span-2 flex justify-center mt-6">
//           <button
//             onClick={handleSubmit}
//             className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
//           >
//             Submit
//           </button>
//         </div>
//       </form>

//       {/* Modal for Adding New Sector */}
//       {isModalOpen && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
//           <div className="bg-gray-800 p-6 rounded-lg w-96">
//             <h3 className="text-xl font-bold mb-4">Add New Sector</h3>
//             <input
//               type="text"
//               placeholder="Sector Name"
//               value={newSector}
//               onChange={(e) => setNewSector(e.target.value)}
//               className="w-full mb-3 p-2 rounded-md bg-gray-700 border border-gray-600"
//             />
//             <input
//               type="number"
//               placeholder="Cost (in billions)"
//               value={newCost}
//               onChange={(e) => setNewCost(e.target.value)}
//               className="w-full mb-3 p-2 rounded-md bg-gray-700 border border-gray-600"
//             />
//             <div className="flex justify-end gap-2">
//               <button
//                 onClick={() => setIsModalOpen(false)}
//                 className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleAddSector}
//                 className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
//               >
//                 Add Sector
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AddGraph;

// import React, { useState } from 'react';

// const GraphAddForm = ({ onAdd, onClose }) => {
//   const [newSector, setNewSector] = useState('');
//   const [newCost, setNewCost] = useState('');

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (newSector && newCost) {
//       onAdd(newSector, newCost);
//       setNewSector('');
//       setNewCost('');
//     }
//   };

//   return (
//     <div className="fixed top-0 right-0 h-full w-80 bg-gray-800 p-6 shadow-2xl text-white">
//       <button
//         className="absolute top-3 right-3 text-white hover:text-gray-400 transition duration-300"
//         onClick={onClose}
//       >
//         ✕
//       </button>
//       <h3 className="text-xl font-bold mb-6">Add New Sector</h3>
//       <form onSubmit={handleSubmit}>
//         <div className="mb-4">
//           <label className="block mb-2">Sector:</label>
//           <input
//             type="text"
//             value={newSector}
//             onChange={(e) => setNewSector(e.target.value)}
//             className="w-full p-2 bg-gray-700 rounded text-white"
//           />
//         </div>
//         <div className="mb-6">
//           <label className="block mb-2">Cost (in billions):</label>
//           <input
//             type="number"
//             value={newCost}
//             onChange={(e) => setNewCost(e.target.value)}
//             className="w-full p-2 bg-gray-700 rounded text-white"
//           />
//         </div>
//         <button
//           type="submit"
//           className="w-full p-3 bg-blue-500 text-white rounded hover:bg-blue-600 transition duration-300"
//         >
//           Add
//         </button>
//       </form>
//     </div>
//   );
// };

// export default GraphAddForm;

// src/Component/GraphComponent/addSector_Graph.js
// import React, { useState, useEffect } from 'react';
// import { useDispatch } from 'react-redux';
// import { addGraph } from '../../FeatureRedux/GraphData/addGraphSection';
// import { Graphupdate } from '../../FeatureRedux/GraphData/updateGraphSection';
// import { getallGraphdata } from '../../FeatureRedux/GraphData/showGraphdata';
// import { X } from 'lucide-react';
// import { ToastContainer, toast } from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css';

// const AddSector_Graph = ({ handleCloseModal, editData, isEditMode }) => {
//   const dispatch = useDispatch();
//   const [formData, setFormData] = useState({
//     sector: '',
//     cost: ''
//   });
//   const [errors, setErrors] = useState({});

//   useEffect(() => {
//     if (isEditMode && editData) {
//       setFormData({
//         sector: editData.sector,
//         cost: editData.cost
//       });
//     }
//   }, [editData, isEditMode]);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
//     // Clear error when user types
//     if (errors[name]) {
//       setErrors(prev => ({ ...prev, [name]: '' }));
//     }
//   };

//   const validateForm = () => {
//     const newErrors = {};
//     if (!formData.sector.trim()) newErrors.sector = 'Sector is required';
//     if (!formData.cost) newErrors.cost = 'Cost is required';
//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
    
//     if (!validateForm()) return;

//     try {
//       if (isEditMode) {
//         await dispatch(Graphupdate({
//           id: editData._id,
//           data: formData
//         })).unwrap();
//         toast.success('Sector updated successfully!', {
//           position: 'top-center',
//           autoClose: 4000,
//         });
//       } else {
//         await dispatch(addGraph(formData)).unwrap();
//         toast.success('Sector added successfully!', {
//           position: 'top-center',
//           autoClose: 4000,
//         });
//       }
//       dispatch(getallGraphdata());
//       handleCloseModal();
//     } catch (error) {
//       toast.error(error || 'Operation failed. Please try again.', {
//         position: 'top-center',
//         autoClose: 4000,
//       });
//     }
//   };

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//       <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md border border-gray-700 shadow-lg">
//         <div className="flex justify-between items-center mb-4">
//           <h3 className="text-xl font-semibold text-white">
//             {isEditMode ? 'Edit Sector' : 'Add New Sector'}
//           </h3>
//           <button onClick={handleCloseModal} className="text-gray-400 hover:text-white">
//             <X size={20} />
//           </button>
//         </div>
        
//         <form onSubmit={handleSubmit}>
//           <div className="mb-4">
//             <label className="block mb-2 text-gray-300">Sector:</label>
//             <input
//               type="text"
//               name="sector"
//               value={formData.sector}
//               onChange={handleChange}
//               className={`w-full p-2 bg-gray-700 rounded text-white border ${errors.sector ? 'border-red-500' : 'border-gray-600'} focus:border-blue-500 focus:outline-none`}
//             />
//             {errors.sector && <p className="text-red-500 text-sm mt-1">{errors.sector}</p>}
//           </div>
//           <div className="mb-6">
//             <label className="block mb-2 text-gray-300">Cost (in billions):</label>
//             <input
//               type="number"
//               name="cost"
//               value={formData.cost}
//               onChange={handleChange}
//               className={`w-full p-2 bg-gray-700 rounded text-white border ${errors.cost ? 'border-red-500' : 'border-gray-600'} focus:border-blue-500 focus:outline-none`}
//             />
//             {errors.cost && <p className="text-red-500 text-sm mt-1">{errors.cost}</p>}
//           </div>
//           <button
//             type="submit"
//             className="w-full p-3 bg-blue-600 text-white rounded hover:bg-blue-700 transition font-medium"
//           >
//             {isEditMode ? 'Update Sector' : 'Add Sector'}
//           </button>
//         </form>
//       </div>
//       <ToastContainer />
//     </div>
//   );
// };

// export default AddSector_Graph;