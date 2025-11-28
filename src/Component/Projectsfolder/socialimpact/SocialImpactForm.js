import React, { useState } from 'react';
import { X } from 'lucide-react';

function SocialImpactForm({ showForm, setShowForm, onAddItem, projectiondataID }) {
  const [formData, setFormData] = useState({
    category: '',
    impact: '',
    year: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Optionally validate the form before submission
    if (!formData.category || !formData.impact || !formData.year) {
      alert('Please fill out all fields.');
      return;
    }

    // Add projectiondataID to the item if needed
    const newItem = {
      ...formData,
      projectiondataID,
    };

    onAddItem(newItem);
    setFormData({ category: '', impact: '', year: '' });
    setShowForm(false);
  };

  if (!showForm) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-gray-900 p-6 rounded-lg w-full max-w-lg shadow-lg border border-gray-700 text-white">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Add Social Impact</h3>
          <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="category" className="block mb-1 text-sm">Category</label>
            <input
              type="text"
              name="category"
              id="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. Health, Education"
              required
            />
          </div>
          <div>
            <label htmlFor="impact" className="block mb-1 text-sm">Impact</label>
            <input
              type="text"
              name="impact"
              id="impact"
              value={formData.impact}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. Improved literacy, reduced pollution"
              required
            />
          </div>
          <div>
            <label htmlFor="year" className="block mb-1 text-sm">Year</label>
            <input
              type="number"
              name="year"
              id="year"
              value={formData.year}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. 2025"
              required
            />
          </div>
          <div className="flex justify-end pt-2 space-x-4">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white"
            >
              Add Impact
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SocialImpactForm;
