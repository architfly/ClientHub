// src/components/ProjectDetailsPage.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const ProjectDetailsPage = () => {
  const { sector } = useParams();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await axios.get('/project/allProjects', {
          headers: {
            'x-company-id': '67ce66294f28f85e4ff91e2c',
            'Content-Type': 'application/json'
          }
        });
        const filteredProjects = response.data.data.filter(
          p => p.sector === sector
        );
        setProjects(filteredProjects);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [sector]);

  if (loading) return <div className="text-center p-8">Loading...</div>;
  if (error) return <div className="text-center p-8 text-red-500">Error: {error}</div>;

  return (
    <div className="p-4 bg-gray-900 min-h-screen">
      <button 
        onClick={() => navigate(-1)} 
        className="mb-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        Back to Chart
      </button>
      
      <h1 className="text-2xl font-bold text-white mb-6">Projects in {sector} Sector</h1>
      
      {projects.length === 0 ? (
        <p className="text-white">No projects found for this sector.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project, index) => (
            <div key={index} className="bg-gray-800 p-4 rounded-lg border border-gray-700">
              <h2 className="text-xl font-semibold text-white">{project.projectName}</h2>
              <p className="text-gray-300 mt-2">{project.description || 'No description available'}</p>
              <div className="mt-4 text-sm text-gray-400">
                <p><span className="font-medium">Country:</span> {project.country || 'N/A'}</p>
                <p><span className="font-medium">State:</span> {project.state || 'N/A'}</p>
                <p><span className="font-medium">Budget:</span> {project.budget || 'N/A'}</p>
                <p><span className="font-medium">Sector:</span> {project.sector || 'N/A'}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectDetailsPage;