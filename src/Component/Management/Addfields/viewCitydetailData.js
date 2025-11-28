import React, { useState, useEffect, useRef } from 'react';
import { FaMapMarkerAlt, FaHistory, FaBus, FaUsers, FaChartLine, FaMusic, FaMoneyBillWave, FaLaptopCode, FaExclamationTriangle, FaChevronDown, FaDownload } from 'react-icons/fa';
import Chart from 'chart.js/auto';
import { useLocation } from 'react-router-dom';
import { getAllCity } from '../../../FeatureRedux/citydetailReducer/getCityDetail';
import { useDispatch, useSelector } from 'react-redux';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const sectionIcons = {
  'History': <FaHistory className="text-indigo-400" />,
  'Transport': <FaBus className="text-indigo-400" />,
  'Social Impact': <FaUsers className="text-indigo-400" />,
  'Population': <FaChartLine className="text-indigo-400" />,
  'Culture': <FaMusic className="text-indigo-400" />,
  'Economy': <FaMoneyBillWave className="text-indigo-400" />,
  'Technology': <FaLaptopCode className="text-indigo-400" />,
  'Infrastructure': <FaLaptopCode className="text-indigo-400" />,
  'Public': <FaUsers className="text-indigo-400" />
};

const ViewCitydetailData = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const location = useLocation();
  const { cityname, statee, country } = location.state || {};
  const dispatch = useDispatch();
  const sectionRefs = useRef({});
  const imageRefs = useRef({});
  const containerRef = useRef(null);
  const pdfRef = useRef(null);

  // Register section refs
  const registerSectionRef = (sectionId, element) => {
    if (element) {
      sectionRefs.current[sectionId] = element;
    }
  };

  // Register image refs
  const registerImageRef = (id, element) => {
    if (element) {
      imageRefs.current[id] = element;
    }
  };

  // Improved scroll to section function
  const scrollToSection = (sectionId) => {
    const container = containerRef.current;
    const element = sectionRefs.current[sectionId];
    
    if (container && element) {
      // Calculate the position relative to the container
      const containerRect = container.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();
      const scrollPosition = elementRect.top - containerRect.top + container.scrollTop - 80;
      
      container.scrollTo({
        top: scrollPosition,
        behavior: 'smooth'
      });
      
      setActiveTab(sectionId);
      setMobileMenuOpen(false);
    }
  };

  // Handle scroll events
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      setIsScrolled(container.scrollTop > 50);
      
      // Find which section is currently in view
      const containerRect = container.getBoundingClientRect();
      let currentSection = 'overview';
      let closestDistance = Infinity;
      
      Object.entries(sectionRefs.current).forEach(([sectionId, element]) => {
        if (element) {
          const elementRect = element.getBoundingClientRect();
          const elementTopRelativeToContainer = elementRect.top - containerRect.top;
          const elementBottomRelativeToContainer = elementRect.bottom - containerRect.top;
          
          // Check if element is in view
          if (elementTopRelativeToContainer <= 100 && elementBottomRelativeToContainer >= 100) {
            const distance = Math.abs(elementTopRelativeToContainer - 80);
            if (distance < closestDistance) {
              closestDistance = distance;
              currentSection = sectionId;
            }
          }
        }
      });
      
      setActiveTab(currentSection);
    };
    
    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  // Load city data
  useEffect(() => {
    const state = statee;
    if (cityname && state && country) {
      dispatch(getAllCity({ cityname, state, country }));
    }
  }, [cityname, statee, country, dispatch]);

  const { data, error, isLoading } = useSelector(s => s.getAllCity);
  const cityData = data?.data?.city || {};
  const sectionsData = data?.data || {};

  // Function to download PDF
  const downloadPDF = async () => {
    setIsGeneratingPDF(true);
    try {
      // Scroll to top before capturing
      containerRef.current.scrollTo(0, 0);
      
      // Wait for any animations or scrolls to complete
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Get the element to convert to PDF
      const element = pdfRef.current;
      
      // Hide elements that shouldn't appear in PDF
      const originalStyles = {};
      const elementsToHide = document.querySelectorAll('.no-print, .mobile-nav, .desktop-nav');
      
      elementsToHide.forEach(el => {
        originalStyles[el] = el.style.display;
        el.style.display = 'none';
      });
      
      // Capture the element
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        scrollY: -window.scrollY
      });
      
      // Restore hidden elements
      elementsToHide.forEach(el => {
        el.style.display = originalStyles[el];
      });
      
      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${cityData.cityname || 'city'}_report.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mb-4"></div>
          <p className="text-white text-lg">Loading city data.........</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-4">
        <FaExclamationTriangle className="text-red-500 text-5xl mb-4" />
        <h2 className="text-2xl font-bold mb-2">Error Loading City Data</h2>
        <p className="text-gray-300 mb-4">{error.message || 'Failed to fetch city details'}</p>
        <button 
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-300"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!cityData || Object.keys(cityData).length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-4">
        <h2 className="text-2xl font-bold mb-2">No City Data Found</h2>
        <p className="text-gray-300 mb-4">We couldn't find information for {cityname}</p>
      </div>
    );
  }

  // Handle image hover effects
  const handleMouseEnter = (id) => {
    const img = imageRefs.current[id];
    if (img) {
      img.style.transform = 'scale(1.05)';
    }
  };

  const handleMouseLeave = (id) => {
    const img = imageRefs.current[id];
    if (img) {
      img.style.transform = 'scale(1)';
    }
  };

  return (
    <div 
      ref={containerRef}
      className="bg-gray-900 text-gray-100" 
      style={{
        overflowY: 'scroll',
        height: '80vh',
        width: '100%',
        scrollbarWidth: 'px',
        msOverflowStyle: 'none'
      }}
    >
      {/* Floating Download Button */}
      <button
        onClick={downloadPDF}
        disabled={isGeneratingPDF}
        className="fixed bottom-8 right-8 z-50 bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-full shadow-lg transition-all duration-300 flex items-center justify-center"
        title="Download PDF Report"
      >
        {isGeneratingPDF ? (
          <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        ) : (
          <FaDownload className="text-xl" />
        )}
      </button>

      {/* Main content with PDF ref */}
      <div ref={pdfRef}>
        {/* Hero Section */}
        <div className="relative h-[70vh] min-h-[500px] overflow-hidden">
          <div className="absolute inset-0 bg-gray-900/60 z-10"></div>
          <img 
            src={cityData.imageUrl || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80'} 
            alt={cityData.cityname} 
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="relative z-20 h-full flex flex-col justify-end pb-16">
            <div className="container mx-auto px-4">
              <div className="max-w-3xl">
                <div className="inline-block bg-indigo-600/90 text-white px-4 py-1 rounded-full text-sm font-medium mb-4">
                  {cityData.country || 'City'}
                </div>
                <h1 className="text-5xl md:text-6xl font-bold mb-4 text-white leading-tight">
                  {cityData.cityname || 'City'}
                </h1>
                <p className="text-xl text-gray-300 mb-8 max-w-2xl">
                  {cityData.description || 'Discover the rich culture and history of this city'}
                </p>
                <div className="flex flex-wrap gap-4">
                  <button 
                    onClick={() => scrollToSection('overview')}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300"
                  >
                    Explore City
                  </button>
                  <button 
                    onClick={() => scrollToSection('culture')}
                    className="bg-gray-800 hover:bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300"
                  >
                    Discover Culture
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Toggle */}
        <div className="lg:hidden sticky top-0 z-50 bg-gray-900/95 backdrop-blur-sm border-b border-gray-800 no-print mobile-nav">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="w-full py-4 px-6 flex items-center justify-between text-white font-medium"
          >
            <span>Jump to Section</span>
            <FaChevronDown className={`transition-transform duration-300 ${mobileMenuOpen ? 'transform rotate-180' : ''}`} />
          </button>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-gray-800/95 backdrop-blur-sm border-b border-gray-700 z-40 no-print mobile-nav">
            <div className="container mx-auto px-4 py-2">
              <nav className="flex flex-col space-y-2">
                {Object.entries(sectionIcons).map(([section, icon]) => {
                  const sectionId = section.toLowerCase().replace(' ', '-');
                  const sectionDataKey = section.toLowerCase().replace(' ', '');
                  if (!sectionsData[sectionDataKey] || sectionsData[sectionDataKey].length === 0) return null;
                  
                  return (
                    <button
                      key={section}
                      onClick={() => scrollToSection(sectionId)}
                      className={`flex items-center whitespace-nowrap px-4 py-3 rounded-lg transition-all ${activeTab === sectionId ? 'bg-indigo-600 text-white' : 'hover:bg-gray-700 text-gray-300'}`}
                    >
                      <span className="mr-3">{icon}</span>
                      {section}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Desktop Navigation */}
        <div className={`hidden lg:block sticky top-0 z-50 transition-all duration-300 ${isScrolled ? ' backdrop-blur-sm shadow-lg py-2 border-gray-800' : 'bg-transparent py-4'} no-print desktop-nav`}>
          <div className="container mx-auto px-4">
            <nav className="flex overflow-x-auto scrollbar-hide space-x-1 justify-center">
              {Object.entries(sectionIcons).map(([section, icon]) => {
                const sectionId = section.toLowerCase().replace(' ', '-');
                const sectionDataKey = section.toLowerCase().replace(' ', '');
                if (!sectionsData[sectionDataKey] || sectionsData[sectionDataKey].length === 0) return null;
                
                return (
                  <button
                    key={section}
                    onClick={() => scrollToSection(sectionId)}
                    className={`flex items-center whitespace-nowrap px-5 py-3 rounded-lg transition-all ${activeTab === sectionId ? ' text-white shadow-md' : 'hover:bg-gray-800 text-gray-300'}`}
                  >
                    <span className="mr-2">{icon}</span>
                    {section}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="container mx-auto px-4 py-12 max-w-7xl">
          {/* Overview Section */}
          <section 
            id="overview" 
            ref={el => registerSectionRef('overview', el)}
            className="mb-20 scroll-mt-24"
          >
            <div className="flex items-center mb-8">
              <div className="bg-indigo-600/20 p-3 rounded-lg mr-4">
                <FaMapMarkerAlt className="text-indigo-400 text-2xl" />
              </div>
              <h2 className="text-3xl font-bold text-white">City Overview</h2>
            </div>
            
            <div className="grid lg:grid-cols-2 gap-8 items-start">
              <div className="rounded-xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300">
                <img 
                  src={cityData.imageUrl || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80'} 
                  alt={cityData.cityname} 
                  className="w-full h-full object-cover"
                />
              </div>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-semibold text-white mb-4">About {cityData.cityname}</h3>
                  <p className="text-gray-300 leading-relaxed">
                    {cityData.description || 'No description available'}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 hover:border-indigo-500 transition-colors duration-300">
                    <h4 className="font-medium text-gray-300 mb-1">Country</h4>
                    <p className="text-white font-medium">{cityData.country || 'N/A'}</p>
                  </div>
                  <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 hover:border-indigo-500 transition-colors duration-300">
                    <h4 className="font-medium text-gray-300 mb-1">State</h4>
                    <p className="text-white font-medium">{cityData.state || 'N/A'}</p>
                  </div>
                  <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 hover:border-indigo-500 transition-colors duration-300">
                    <h4 className="font-medium text-gray-300 mb-1">Latitude</h4>
                    <p className="text-white font-medium">{cityData.latitude || 'N/A'}</p>
                  </div>
                  <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 hover:border-indigo-500 transition-colors duration-300">
                    <h4 className="font-medium text-gray-300 mb-1">Longitude</h4>
                    <p className="text-white font-medium">{cityData.longitude || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* History Section */}
          {sectionsData.history?.length > 0 && (
            <section 
              id="history" 
              ref={el => registerSectionRef('history', el)}
              className="mb-20 scroll-mt-24"
            >
              <div className="flex items-center mb-8">
                <div className="bg-indigo-600/20 p-3 rounded-lg mr-4">
                  <FaHistory className="text-indigo-400 text-2xl" />
                </div>
                <h2 className="text-3xl font-bold text-white">History</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                {sectionsData.history.map((item, index) => (
                  <div key={index} className="bg-gray-800/50 rounded-xl shadow-lg overflow-hidden transition-all duration-300 h-full flex flex-col hover:shadow-xl border border-gray-700 hover:border-indigo-500">
                    {item.imageUrl && (
                      <div className="h-48 overflow-hidden">
                        <img 
                          src={item.imageUrl} 
                          alt={item.title} 
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="p-6 flex-grow flex flex-col">
                      <h3 className="text-xl font-semibold mb-3 text-white">{item.title || 'Historical Information'}</h3>
                      <p className="text-gray-300 flex-grow">{item.content || 'No historical details available'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Transport Section */}
          {sectionsData.transport?.length > 0 && (
            <section 
              id="transport" 
              ref={el => registerSectionRef('transport', el)}
              className="mb-20 scroll-mt-24"
            >
              <div className="flex items-center mb-8">
                <div className="bg-indigo-600/20 p-3 rounded-lg mr-4">
                  <FaBus className="text-indigo-400 text-2xl" />
                </div>
                <h2 className="text-3xl font-bold text-white">Transport</h2>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sectionsData.transport.map((item, index) => (
                  <div key={index} className="bg-gray-800/50 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 h-full border border-gray-700 hover:border-indigo-500">
                    {item.imageUrl && (
                      <div className="h-40 overflow-hidden">
                        <img src={item.imageUrl} alt={item.type} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="bg-indigo-600/30 p-2 rounded-lg mr-3">
                          <FaBus className="text-indigo-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-white">{item.type || 'Transport'}</h3>
                      </div>
                      <p className="text-gray-300">{item.details || 'No transport details available'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Social Impact Section */}
          {sectionsData.socialImpact?.length > 0 && (
            <section 
              id="social-impact" 
              ref={el => registerSectionRef('social-impact', el)}
              className="mb-20 scroll-mt-24"
            >
              <div className="flex items-center mb-8">
                <div className="bg-indigo-600/20 p-3 rounded-lg mr-4">
                  <FaUsers className="text-indigo-400 text-2xl" />
                </div>
                <h2 className="text-3xl font-bold text-white">Social Impact</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                {sectionsData.socialImpact.map((item, index) => (
                  <div key={index} className="bg-gray-800/50 rounded-xl shadow-lg overflow-hidden flex flex-col md:flex-row h-full hover:shadow-xl transition-all duration-300 border border-gray-700 hover:border-indigo-500">
                    {item.imageUrl && (
                      <div className="md:w-1/3 h-48 md:h-auto overflow-hidden">
                        <img src={item.imageUrl} alt={item.aspect} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="p-6 md:w-2/3">
                      <h3 className="text-xl font-semibold mb-3 text-white">{item.aspect || 'Social Aspect'}</h3>
                      <p className="text-gray-300">{item.impact || 'No impact information available'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Population Section */}
          {sectionsData.population?.length > 0 && (
            <section 
              id="population" 
              ref={el => registerSectionRef('population', el)}
              className="mb-20 scroll-mt-24"
            >
              <div className="flex items-center mb-8">
                <div className="bg-indigo-600/20 p-3 rounded-lg mr-4">
                  <FaChartLine className="text-indigo-400 text-2xl" />
                </div>
                <h2 className="text-3xl font-bold text-white">Population</h2>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {sectionsData.population.map((item, index) => (
                  <div key={index} className="bg-gray-800/50 rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 border border-gray-700 hover:border-indigo-500">
                    <h3 className="text-xl font-semibold mb-3 text-white">Population {item.year ? `in ${item.year}` : ''}</h3>
                    {item.count ? (
                      <>
                        <p className="text-3xl font-bold text-indigo-400 mb-3">{item.count.toLocaleString()}</p>
                        <p className="text-gray-300">{item.notes || ''}</p>
                      </>
                    ) : (
                      <p className="text-gray-400 italic">No population data available</p>
                    )}
                  </div>
                ))}
              </div>
              
              <div className="bg-gray-800/50 p-6 rounded-xl shadow-lg border border-gray-700">
                <h3 className="text-xl font-semibold mb-4 text-white">Population Growth</h3>
                <div className="h-64">
                  <PopulationChart populationData={sectionsData.population} />
                </div>
              </div>
            </section>
          )}

          {/* Culture Section */}
          {sectionsData.culture?.length > 0 && (
            <section 
              id="culture" 
              ref={el => registerSectionRef('culture', el)}
              className="mb-20 scroll-mt-24"
            >
              <div className="flex items-center mb-8">
                <div className="bg-indigo-600/20 p-3 rounded-lg mr-4">
                  <FaMusic className="text-indigo-400 text-2xl" />
                </div>
                <h2 className="text-3xl font-bold text-white">Culture</h2>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sectionsData.culture.map((item, index) => (
                  <div key={index} className="bg-gray-800/50 rounded-xl shadow-lg overflow-hidden group h-full hover:shadow-xl transition-all duration-300 border border-gray-700 hover:border-indigo-500">
                    {item.imageUrl ? (
                      <div className="relative overflow-hidden h-48">
                        <img 
                          src={item.imageUrl} 
                          alt={item.aspect} 
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-70"></div>
                        <h3 className="absolute bottom-4 left-4 text-white text-xl font-semibold">{item.aspect || 'Cultural Aspect'}</h3>
                      </div>
                    ) : (
                      <div className="h-48 bg-gray-700 flex items-center justify-center">
                        <h3 className="text-white text-xl font-semibold">{item.aspect || 'Cultural Aspect'}</h3>
                      </div>
                    )}
                    <div className="p-5">
                      <p className="text-gray-300">{item.details || 'No cultural details available'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Economy Section */}
          {sectionsData.economy?.length > 0 && (
            <section 
              id="economy" 
              ref={el => registerSectionRef('economy', el)}
              className="mb-20 scroll-mt-24"
            >
              <div className="flex items-center mb-8">
                <div className="bg-indigo-600/20 p-3 rounded-lg mr-4">
                  <FaMoneyBillWave className="text-indigo-400 text-2xl" />
                </div>
                <h2 className="text-3xl font-bold text-white">Economy</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                {sectionsData.economy.map((item, index) => (
                  <div key={index} className="bg-gray-800/50 rounded-xl shadow-lg p-6 border-l-4 border-indigo-500 hover:shadow-xl transition-all duration-300">
                    <h3 className="text-xl font-semibold mb-3 text-white">{item.sector || 'Economic Sector'}</h3>
                    <p className="text-gray-300">{item.info || 'No economic information available'}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Technology Section */}
          {sectionsData.technology?.length > 0 && (
            <section 
              id="technology" 
              ref={el => registerSectionRef('technology', el)}
              className="mb-20 scroll-mt-24"
            >
              <div className="flex items-center mb-8">
                <div className="bg-indigo-600/20 p-3 rounded-lg mr-4">
                  <FaLaptopCode className="text-indigo-400 text-2xl" />
                </div>
                <h2 className="text-3xl font-bold text-white">Technology</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                {sectionsData.technology.map((item, index) => {
                  const imgId = `tech-img-${index}`;
                  return (
                    <div 
                      key={index} 
                      className="relative rounded-xl overflow-hidden h-64 shadow-lg hover:shadow-xl transition-all duration-300"
                      onMouseEnter={() => handleMouseEnter(imgId)}
                      onMouseLeave={() => handleMouseLeave(imgId)}
                    >
                      {item.imageUrl ? (
                        <img 
                          ref={el => registerImageRef(imgId, el)}
                          src={item.imageUrl} 
                          alt={item.field} 
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500"
                        />
                      ) : (
                        <div className="absolute inset-0 w-full h-full bg-gray-700"></div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-80"></div>
                      <div className="absolute inset-0 p-6 flex flex-col justify-end">
                        <h3 className="text-white text-xl font-semibold mb-2">{item.field || 'Technology'}</h3>
                        <p className="text-gray-200">
                          {item.description || 'No technology details available'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Infrastructure Section */}
          {sectionsData.infrastructure?.length > 0 && (
            <section 
              id="infrastructure" 
              ref={el => registerSectionRef('infrastructure', el)}
              className="mb-20 scroll-mt-24"
            >
              <div className="flex items-center mb-8">
                <div className="bg-indigo-600/20 p-3 rounded-lg mr-4">
                  <FaLaptopCode className="text-indigo-400 text-2xl" />
                </div>
                <h2 className="text-3xl font-bold text-white">Infrastructure</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                {sectionsData.infrastructure.map((item, index) => {
                  const imgId = `infra-img-${index}`;
                  return (
                    <div 
                      key={index} 
                      className="relative rounded-xl overflow-hidden h-64 shadow-lg hover:shadow-xl transition-all duration-300"
                      onMouseEnter={() => handleMouseEnter(imgId)}
                      onMouseLeave={() => handleMouseLeave(imgId)}
                    >
                      {item.imageUrl ? (
                        <img 
                          ref={el => registerImageRef(imgId, el)}
                          src={item.imageUrl} 
                          alt={item.field} 
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500"
                        />
                      ) : (
                        <div className="absolute inset-0 w-full h-full bg-gray-700"></div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-80"></div>
                      <div className="absolute inset-0 p-6 flex flex-col justify-end">
                        <h3 className="text-white text-xl font-semibold mb-2">{item.field || 'Infrastructure'}</h3>
                        <p className="text-gray-200">
                          {item.description || 'No infrastructure details available'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Public Section */}
          {sectionsData.public?.length > 0 && (
            <section 
              id="public" 
              ref={el => registerSectionRef('public', el)}
              className="mb-20 scroll-mt-24"
            >
              <div className="flex items-center mb-8">
                <div className="bg-indigo-600/20 p-3 rounded-lg mr-4">
                  <FaUsers className="text-indigo-400 text-2xl" />
                </div>
                <h2 className="text-3xl font-bold text-white">Public</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                {sectionsData.public.map((item, index) => (
                  <div key={index} className="bg-gray-800/50 rounded-xl shadow-lg p-6 border-l-4 border-indigo-500 hover:shadow-xl transition-all duration-300">
                    <h3 className="text-xl font-semibold mb-3 text-white">{item.field || 'Public'}</h3>
                    <p className="text-gray-300">{item.description || 'No public information available'}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

// Chart Component using Chart.js
const PopulationChart = ({ populationData }) => {
  const chartRef = useRef(null);
  
  useEffect(() => {
    if (!chartRef.current || !populationData || populationData.length === 0) return;

    const ctx = chartRef.current.getContext('2d');
    
    const sortedData = [...populationData].sort((a, b) => (a.year || 0) - (b.year || 0));
    
    const chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: sortedData.map(item => item.year ? item.year.toString() : ''),
        datasets: [{
          label: 'Population',
          data: sortedData.map(item => item.count || 0),
          backgroundColor: 'rgba(99, 102, 241, 0.2)',
          borderColor: 'rgba(99, 102, 241, 1)',
          borderWidth: 2,
          tension: 0.3,
          pointBackgroundColor: 'rgba(99, 102, 241, 1)',
          pointRadius: 4,
          pointHoverRadius: 6,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(17, 24, 39, 0.95)',
            titleColor: '#ffffff',
            bodyColor: '#e5e7eb',
            borderColor: 'rgba(255, 255, 255, 0.1)',
            borderWidth: 1,
            callbacks: {
              label: function(context) {
                return `Population: ${context.raw.toLocaleString()}`;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: '#9ca3af',
              callback: function(value) {
                return value.toLocaleString();
              }
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.05)'
            }
          },
          x: {
            ticks: {
              color: '#9ca3af'
            },
            grid: {
              display: false
            }
          }
        }
      }
    });

    return () => {
      chart.destroy();
    };
  }, [populationData]);

  if (!populationData || populationData.length === 0) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-gray-700 rounded">
        <p className="text-gray-400 italic">No population data available for chart</p>
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <canvas ref={chartRef} />
    </div>
  );
};

export default ViewCitydetailData;
// import React, { useState, useEffect, useRef } from 'react';
// import { FaMapMarkerAlt, FaHistory, FaBus, FaUsers, FaChartLine, FaMusic, FaMoneyBillWave, FaLaptopCode, FaExclamationTriangle } from 'react-icons/fa';
// import Chart from 'chart.js/auto';
// import { useLocation } from 'react-router-dom';
// import { getAllCity } from '../../../FeatureRedux/citydetailReducer/getCityDetail';
// import { useDispatch, useSelector } from 'react-redux';



// const sectionIcons = {
//   'History': <FaHistory />,
//   'Transport': <FaBus />,
//   'Social Impact': <FaUsers />,
//   'Population': <FaChartLine />,
//   'Culture': <FaMusic />,
//   'Economy': <FaMoneyBillWave />,
//   'Technology': <FaLaptopCode />
// };

// const ViewCitydetailData = () => {
//   const [activeTab, setActiveTab] = useState('overview');
//   const [isScrolled, setIsScrolled] = useState(false);
//   const location = useLocation();
//   const { cityname, statee, country } = location.state || {};
//   const dispatch = useDispatch();

//   // Moved useEffect to the top level of the component
//   useEffect(() => {
//     const handleScroll = () => {
//       setIsScrolled(window.scrollY > 50);
      
//       const sections = document.querySelectorAll('section[id]');
//       let currentSection = 'overview';
      
//       sections.forEach(section => {
//         const sectionTop = section.offsetTop - 100;
//         if (window.scrollY >= sectionTop) {
//           currentSection = section.id;
//         }
//       });
      
//       setActiveTab(currentSection);
//     };
    
//     window.addEventListener('scroll', handleScroll);
//     return () => window.removeEventListener('scroll', handleScroll);
//   }, []);

//   useEffect(() => {
//     const state = statee;
//     if (cityname && state && country) {
//       dispatch(getAllCity({ cityname, state, country }));
//     }
//   }, [cityname, statee, country, dispatch]);

//   const { data, error, isLoading } = useSelector(s => s.getAllCity);
//   const cityData = data?.data?.city || {};
//   const sectionsData = data?.data || {};

//     useEffect(() => {
//     const handleScroll = () => {
//       setIsScrolled(window.scrollY > 50);
      
//       const sections = document.querySelectorAll('section[id]');
//       let currentSection = 'overview';
      
//       sections.forEach(section => {
//         const sectionTop = section.offsetTop - 100;
//         if (window.scrollY >= sectionTop) {
//           currentSection = section.id;
//         }
//       });
      
//       setActiveTab(currentSection);
//     };
    
//     window.addEventListener('scroll', handleScroll);
//     return () => window.removeEventListener('scroll', handleScroll);
//   }, []);

//   // Loading state UI (removed Loader component reference)
//   if (isLoading) {
//     return (
//       <div className="flex items-center justify-center h-screen bg-gray-900">
//         <div className="text-center">
//           <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
//           <p className="text-white text-lg">Loading city data...</p>
//         </div>
//       </div>
//     );
//   }

//   // Error state UI
//   if (error) {
//     return (
//       <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white p-4">
//         <FaExclamationTriangle className="text-red-500 text-5xl mb-4" />
//         <h2 className="text-2xl font-bold mb-2">Error Loading City Data</h2>
//         <p className="text-gray-300 mb-4">{error.message || 'Failed to fetch city details'}</p>
//         <button 
//           className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded"
//           onClick={() => window.location.reload()}
//         >
//           Try Again
//         </button>
//       </div>
//     );
//   }
//   // ... rest of your component code (all the existing JSX) ...

//   // Empty state UI
//   if (!cityData || Object.keys(cityData).length === 0) {
//     return (
//       <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white p-4">
//         <h2 className="text-2xl font-bold mb-2">No City Data Found</h2>
//         <p className="text-gray-300 mb-4">We couldn't find information for {cityname}</p>
//       </div>
//     );
//   }



//   const scrollToSection = (sectionId) => {
//     const element = document.getElementById(sectionId);
//     if (element) {
//       const headerOffset = 80;
//       const elementPosition = element.getBoundingClientRect().top;
//       const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

//       window.scrollTo({
//         top: offsetPosition,
//         behavior: 'smooth'
//       });
      
//       setActiveTab(sectionId);
//     }
//   };

//   // Error handling and loading states
//   if (isLoading) {
//    return <div className="text-center p-4">Loading...</div>;

//   }

//   if (error) {
//     return (
//       <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white p-4">
//         <FaExclamationTriangle className="text-red-500 text-5xl mb-4" />
//         <h2 className="text-2xl font-bold mb-2">Error Loading City Data</h2>
//         <p className="text-gray-300 mb-4">{error.message || 'Failed to fetch city details'}</p>
//         <button 
//           className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded"
//           onClick={() => window.location.reload()}
//         >
//           Try Again
//         </button>
//       </div>
//     );
//   }

//   if (!cityData || Object.keys(cityData).length === 0) {
//     return (
//       <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white p-4">
//         <h2 className="text-2xl font-bold mb-2">No City Data Found</h2>
//         <p className="text-gray-300 mb-4">We couldn't find information for {cityname}</p>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-gray-900 text-gray-100 font-sans" style={{
//       overflowY: 'scroll',
//       height: '80vh',
//       width: '100%',
//       scrollbarWidth: 'px',
//       msOverflowStyle: 'none'
//     }}>
//       {/* Hero Section */}
//       <div className="relative h-96 overflow-hidden">
//         <img 
//           src={cityData.imageUrl || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80'} 
//           alt={cityData.cityname} 
//           className="w-full h-full object-cover"
//         />
//         <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
//           <div className="text-center text-white px-4">
//             <h1 className="text-5xl font-bold mb-4 animate-fade-in">{cityData.cityname || 'City'}</h1>
//             <p className="text-xl mb-6 max-w-2xl mx-auto">{cityData.description || 'Discover the rich culture and history of this city'}</p>
//             <button 
//               onClick={() => scrollToSection('overview')}
//               className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-full transition-all duration-300 transform hover:scale-105"
//             >
//               Explore {cityData.cityname || 'City'}
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Sticky Navigation */}
//       <div className={` top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-gray-800 shadow-lg py-2' : 'bg-transparent py-4'}`}>
//         <div className="container mx-auto px-4">
//           <nav className="flex overflow-x-auto scrollbar-hide space-x-6">
//             {Object.keys(sectionIcons).map((section) => {
//               const sectionId = section.toLowerCase().replace(' ', '-');
//               // Only show sections that have data
//               const sectionDataKey = section.toLowerCase().replace(' ', '');
//               if (!sectionsData[sectionDataKey] || sectionsData[sectionDataKey].length === 0) return null;
              
//               return (
//                 <button
//                   key={section}
//                   onClick={() => scrollToSection(sectionId)}
//                   className={`flex items-center whitespace-nowrap px-4 py-2 rounded-full transition-all ${activeTab === sectionId ? 'bg-blue-600 text-white' : 'hover:bg-gray-700'}`}
//                 >
//                   <span className="mr-2">{sectionIcons[section]}</span>
//                   {section}
//                 </button>
//               );
//             })}
//           </nav>
//         </div>
//       </div>

//       {/* Main Content */}
//       <div className="container mx-auto px-4 py-12">
//         {/* Overview Section */}
//         <Section id="overview" title="City Overview" icon={<FaMapMarkerAlt />}>
//           <div className="grid md:grid-cols-2 gap-8 items-center">
//             <div>
//               <img 
//                 src={cityData.imageUrl || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80'} 
//                 alt={cityData.cityname} 
//                 className="w-full rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300"
//               />
//             </div>
//             <div>
//               <h3 className="text-2xl font-semibold mb-4">About {cityData.cityname}</h3>
//               <p className="text-gray-300 mb-4">{cityData.description || 'No description available'}</p>
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="bg-gray-800 p-4 rounded-lg shadow">
//                   <h4 className="font-semibold text-gray-200">Country</h4>
//                   <p className="text-gray-300">{cityData.country || 'N/A'}</p>
//                 </div>
//                 <div className="bg-gray-800 p-4 rounded-lg shadow">
//                   <h4 className="font-semibold text-gray-200">State</h4>
//                   <p className="text-gray-300">{cityData.state || 'N/A'}</p>
//                 </div>
//                 <div className="bg-gray-800 p-4 rounded-lg shadow">
//                   <h4 className="font-semibold text-gray-200">Latitude</h4>
//                   <p className="text-gray-300">{cityData.latitude || 'N/A'}</p>
//                 </div>
//                 <div className="bg-gray-800 p-4 rounded-lg shadow">
//                   <h4 className="font-semibold text-gray-200">Longitude</h4>
//                   <p className="text-gray-300">{cityData.longitude || 'N/A'}</p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </Section>

//         {/* Dynamic Sections - Only render if data exists */}
//         {sectionsData.history?.length > 0 && (
//           <Section id="history" title="History" icon={<FaHistory />}>
//             <div className="grid md:grid-cols-2 gap-8">
//               {sectionsData.history.map((item, index) => (
//                 <HistoryCard key={index} item={item} />
//               ))}
//             </div>
//           </Section>
//         )}

//         {sectionsData.transport?.length > 0 && (
//           <Section id="transport" title="Transport" icon={<FaBus />}>
//             <div className="grid md:grid-cols-3 gap-6">
//               {sectionsData.transport.map((item, index) => (
//                 <TransportCard key={index} item={item} />
//               ))}
//             </div>
//           </Section>
//         )}

//         {sectionsData.socialImpact?.length > 0 && (
//           <Section id="social-impact" title="Social Impact" icon={<FaUsers />}>
//             <div className="grid md:grid-cols-2 gap-8">
//               {sectionsData.socialImpact.map((item, index) => (
//                 <ImpactCard key={index} item={item} />
//               ))}
//             </div>
//           </Section>
//         )}

//         {sectionsData.population?.length > 0 && (
//           <Section id="population" title="Population" icon={<FaChartLine />}>
//             <div className="grid md:grid-cols-2 gap-8">
//               {sectionsData.population.map((item, index) => (
//                 <PopulationCard key={index} item={item} />
//               ))}
//             </div>
//             <div className="mt-8 bg-gray-800 p-6 rounded-xl shadow">
//               <h3 className="text-xl font-semibold mb-4">Population Growth</h3>
//               <div className="h-64">
//                 <PopulationChart populationData={sectionsData.population} />
//               </div>
//             </div>
//           </Section>
//         )}

//         {sectionsData.culture?.length > 0 && (
//           <Section id="culture" title="Culture" icon={<FaMusic />}>
//             <div className="grid md:grid-cols-3 gap-6">
//               {sectionsData.culture.map((item, index) => (
//                 <CultureCard key={index} item={item} />
//               ))}
//             </div>
//           </Section>
//         )}

//         {sectionsData.economy?.length > 0 && (
//           <Section id="economy" title="Economy" icon={<FaMoneyBillWave />}>
//             <div className="grid md:grid-cols-2 gap-8">
//               {sectionsData.economy.map((item, index) => (
//                 <EconomyCard key={index} item={item} />
//               ))}
//             </div>
//           </Section>
//         )}

//         {sectionsData.technology?.length > 0 && (
//           <Section id="technology" title="Technology" icon={<FaLaptopCode />}>
//             <div className="grid md:grid-cols-2 gap-8">
//               {sectionsData.technology.map((item, index) => (
//                 <TechCard key={index} item={item} />
//               ))}
//             </div>
//           </Section>
//         )}
//       </div>
//     </div>
//   );
// };

// // Component for Section
// const Section = ({ id, title, icon, children }) => {
//   return (
//     <section id={id} className="mb-16 scroll-mt-20">
//       <div className="flex items-center mb-8">
//         <div className="text-blue-400 text-3xl mr-4">{icon}</div>
//         <h2 className="text-3xl font-bold text-gray-100">{title}</h2>
//       </div>
//       {children}
//     </section>
//   );
// };

// // Card Components (updated to handle missing data)
// const HistoryCard = ({ item }) => {
//   const [isExpanded, setIsExpanded] = useState(false);
  
//   return (
//     <div className="bg-gray-800 rounded-xl shadow-md overflow-hidden transition-all duration-300 h-full flex flex-col">
//       {item.imageUrl && (
//         <div className="h-48 overflow-hidden">
//           <img 
//             src={item.imageUrl} 
//             alt={item.title} 
//             className="w-full h-full object-cover"
//           />
//         </div>
//       )}
//       <div className="p-6 flex-grow flex flex-col">
//         <h3 className="text-xl font-semibold mb-2 text-gray-100">{item.title || 'Historical Information'}</h3>
//         {item.content ? (
//           <>
//             <p className={`text-gray-300 flex-grow ${isExpanded ? '' : 'line-clamp-3'}`}>{item.content}</p>
//             <button 
//               onClick={() => setIsExpanded(!isExpanded)}
//               className="mt-3 text-blue-400 hover:text-blue-300 font-medium self-start"
//             >
//               {isExpanded ? 'Read Less' : 'Read More'}
//             </button>
//           </>
//         ) : (
//           <p className="text-gray-400 italic">No historical details available</p>
//         )}
//       </div>
//     </div>
//   );
// };

// const TransportCard = ({ item }) => {
//   return (
//     <div className="bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
//       {item.imageUrl && (
//         <img src={item.imageUrl} alt={item.type} className="w-full h-40 object-cover" />
//       )}
//       <div className="p-5">
//         <div className="flex items-center mb-2">
//           <div className="bg-blue-900 bg-opacity-50 p-2 rounded-full mr-3">
//             <FaBus className="text-blue-400" />
//           </div>
//           <h3 className="text-lg font-semibold text-gray-100">{item.type || 'Transport'}</h3>
//         </div>
//         <p className="text-gray-300">{item.details || 'No transport details available'}</p>
//       </div>
//     </div>
//   );
// };

// const ImpactCard = ({ item }) => {
//   return (
//     <div className="bg-gray-800 rounded-xl shadow-md overflow-hidden flex flex-col md:flex-row">
//       {item.imageUrl && (
//         <img src={item.imageUrl} alt={item.aspect} className="w-full md:w-1/3 h-48 md:h-auto object-cover" />
//       )}
//       <div className="p-6 md:w-2/3">
//         <h3 className="text-xl font-semibold mb-3 text-gray-100">{item.aspect || 'Social Aspect'}</h3>
//         <p className="text-gray-300">{item.impact || 'No impact information available'}</p>
//       </div>
//     </div>
//   );
// };

// const PopulationCard = ({ item }) => {
//   return (
//     <div className="bg-gray-800 rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow duration-300">
//       <h3 className="text-xl font-semibold mb-2 text-gray-100">Population {item.year ? `in ${item.year}` : ''}</h3>
//       {item.count ? (
//         <>
//           <p className="text-3xl font-bold text-blue-400 mb-3">{item.count.toLocaleString()}</p>
//           <p className="text-gray-300">{item.notes || ''}</p>
//         </>
//       ) : (
//         <p className="text-gray-400 italic">No population data available</p>
//       )}
//     </div>
//   );
// };

// const CultureCard = ({ item }) => {
//   return (
//     <div className="bg-gray-800 rounded-xl shadow-md overflow-hidden group">
//       {item.imageUrl ? (
//         <div className="relative overflow-hidden h-48">
//           <img 
//             src={item.imageUrl} 
//             alt={item.aspect} 
//             className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
//           />
//           <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-70"></div>
//           <h3 className="absolute bottom-4 left-4 text-white text-xl font-semibold">{item.aspect || 'Cultural Aspect'}</h3>
//         </div>
//       ) : (
//         <div className="h-48 bg-gray-700 flex items-center justify-center">
//           <h3 className="text-white text-xl font-semibold">{item.aspect || 'Cultural Aspect'}</h3>
//         </div>
//       )}
//       <div className="p-5">
//         <p className="text-gray-300">{item.details || 'No cultural details available'}</p>
//       </div>
//     </div>
//   );
// };

// const EconomyCard = ({ item }) => {
//   return (
//     <div className="bg-gray-800 rounded-xl shadow-md p-6 border-l-4 border-blue-500 hover:shadow-lg transition-shadow duration-300">
//       <h3 className="text-xl font-semibold mb-3 text-gray-100">{item.sector || 'Economic Sector'}</h3>
//       <p className="text-gray-300">{item.info || 'No economic information available'}</p>
//     </div>
//   );
// };

// const TechCard = ({ item }) => {
//   const [isHovered, setIsHovered] = useState(false);
  
//   return (
//     <div 
//       className="relative rounded-xl overflow-hidden h-64 transition-all duration-500"
//       onMouseEnter={() => setIsHovered(true)}
//       onMouseLeave={() => setIsHovered(false)}
//     >
//       {item.imageUrl ? (
//         <img 
//           src={item.imageUrl} 
//           alt={item.field} 
//           className="w-full h-full object-cover transition-transform duration-500"
//           style={{ transform: isHovered ? 'scale(1.05)' : 'scale(1)' }}
//         />
//       ) : (
//         <div className="w-full h-full bg-gray-700"></div>
//       )}
//       <div className={`absolute inset-0 bg-black transition-all duration-500 ${isHovered ? 'bg-opacity-40' : 'bg-opacity-60'}`}></div>
//       <div className="absolute inset-0 p-6 flex flex-col justify-end">
//         <h3 className="text-white text-xl font-semibold mb-2 transition-all duration-300">{item.field || 'Technology'}</h3>
//         <div className={`overflow-hidden transition-all duration-500 ${isHovered ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
//           <p className="text-gray-200 pt-2">
//             {item.description || 'No technology details available'}
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// };

// // Chart Component using Chart.js
// const PopulationChart = ({ populationData }) => {
//   const chartRef = useRef(null);
  
//   useEffect(() => {
//     if (!chartRef.current || !populationData || populationData.length === 0) return;

//     const ctx = chartRef.current.getContext('2d');
    
//     // Sort population data by year
//     const sortedData = [...populationData].sort((a, b) => (a.year || 0) - (b.year || 0));
    
//     const chart = new Chart(ctx, {
//       type: 'bar',
//       data: {
//         labels: sortedData.map(item => item.year ? item.year.toString() : ''),
//         datasets: [{
//           label: 'Population',
//           data: sortedData.map(item => item.count || 0),
//           backgroundColor: 'rgba(56, 182, 255, 0.7)',
//           borderColor: 'rgba(56, 182, 255, 1)',
//           borderWidth: 1,
//           borderRadius: 4,
//           hoverBackgroundColor: 'rgba(56, 182, 255, 0.9)'
//         }]
//       },
//       options: {
//         responsive: true,
//         maintainAspectRatio: false,
//         plugins: {
//           legend: {
//             display: false
//           },
//           tooltip: {
//             callbacks: {
//               label: function(context) {
//                 return `Population: ${context.raw.toLocaleString()}`;
//               }
//             }
//           }
//         },
//         scales: {
//           y: {
//             beginAtZero: true,
//             ticks: {
//               callback: function(value) {
//                 return value.toLocaleString();
//               }
//             },
//             grid: {
//               color: 'rgba(255, 255, 255, 0.1)'
//             }
//           },
//           x: {
//             grid: {
//               display: false
//             }
//           }
//         }
//       }
//     });

//     return () => {
//       chart.destroy();
//     };
//   }, [populationData]);

//   if (!populationData || populationData.length === 0) {
//     return (
//       <div className="h-full w-full flex items-center justify-center bg-gray-700 rounded">
//         <p className="text-gray-400 italic">No population data available for chart</p>
//       </div>
//     );
//   }

//   return (
//     <div className="h-full w-full">
//       <canvas ref={chartRef} />
//     </div>
//   );
// };

// export default ViewCitydetailData;

// import React, { useState, useEffect, useRef } from 'react';
// import { FaMapMarkerAlt, FaHistory, FaBus, FaUsers, FaChartLine, FaMusic, FaMoneyBillWave, FaLaptopCode } from 'react-icons/fa';
// import Chart from 'chart.js/auto';
// import { useLocation } from 'react-router-dom';
// import { getAllCity } from '../../../FeatureRedux/citydetailReducer/getCityDetail';
// import { useDispatch, useSelector } from 'react-redux';

// const cityData = {
//   city: {
//     cityname: "Lucknow",
//     country: "India",
//     state: "Uttar Pradesh",
//     latitude: 26.8467,
//     longitude: 80.9462,
//     imageUrl: "https://images.unsplash.com/photo-1587474260584-136574528ed5?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80",
//     description: "Lucknow, the capital city of Uttar Pradesh, is known as the 'City of Nawabs'. It's famous for its rich history, exquisite cuisine, and the finest Chikankari work. The city beautifully blends traditional culture with modern development."
//   },
//   history: [
//     {
//       title: "Nawabi Era",
//       content: "Lucknow flourished as a cultural and artistic hub under the Nawabs of Awadh in the 18th and 19th centuries. The city became synonymous with refined etiquette, beautiful gardens, poetry, music, and fine cuisine.",
//       imageUrl: "https://tripmusing.com/wp-content/uploads/2025/03/Bara-Imambara.webp"
//     },
//     {
//       title: "British Colonial Period",
//       content: "Lucknow played a significant role during the Indian Rebellion of 1857. The Siege of Lucknow became one of the most famous events of the First War of Indian Independence.",
//       imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
//     }
//   ],
//   transport: [
//     {
//       type: "Metro",
//       details: "The Lucknow Metro is a rapid transit system serving the city with multiple operational corridors. It's one of the fastest built metro systems in the world, with the first phase completed in record time.",
//       imageUrl: "https://images.pexels.com/photos/904272/pexels-photo-904272.jpeg?auto=compress&cs=tinysrgb&w=600"
//     },
//     {
//       type: "Rail",
//       details: "Lucknow is a major railway hub of North India with several important stations including Lucknow Junction, Charbagh Railway Station, and Gomti Nagar Station. The iconic Charbagh station is known for its palace-like architecture.",
//       imageUrl: "https://images.pexels.com/photos/2169286/pexels-photo-2169286.jpeg?auto=compress&cs=tinysrgb&w=600"
//     },
//     {
//       type: "Air",
//       details: "Chaudhary Charan Singh International Airport connects Lucknow to major domestic and international destinations. It's the second busiest airport in North India after Delhi.",
//       imageUrl: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
//     }
//   ],
//   socialImpact: [
//     {
//       aspect: "Education",
//       impact: "Lucknow hosts several prestigious institutions including the Indian Institute of Management (IIM), National Institute of Pharmaceutical Education and Research (NIPER), and Dr. Ram Manohar Lohia National Law University.",
//       imageUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
//     },
//     {
//       aspect: "Healthcare",
//       impact: "The city is a medical hub with institutions like Sanjay Gandhi Postgraduate Institute of Medical Sciences and King George's Medical University providing advanced healthcare services.",
//       imageUrl: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
//     }
//   ],
//   population: [
//     {
//       year: 2011,
//       count: 2815600,
//       notes: "As per 2011 census, Lucknow was the 11th most populous city in India.",
//       imageUrl: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
//     },
//     {
//       year: 2021,
//       count: 3382000,
//       notes: "Estimated urban population in 2021 showing rapid growth.",
//       imageUrl: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
//     }
//   ],
//   culture: [
//     {
//       aspect: "Festivals",
//       details: "Lucknow celebrates all major festivals with great enthusiasm. The city is particularly known for its grand celebrations of Muharram, Eid, Diwali, Holi, and Lucknow Mahotsav - a 10-day cultural festival showcasing the city's heritage.",
//       imageUrl: "https://shikham2002.wordpress.com/wp-content/uploads/2021/10/um5.jpg"
//     },
//     {
//       aspect: "Cuisine",
//       details: "Lucknow is famous for its Awadhi cuisine including kebabs (especially Galouti and Kakori kebabs), biryanis, kormas, and breads like sheermal. Iconic eateries include Tunday Kababi, Rahim's, and Prakash ki Kulfi.",
//       imageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
//     },
//     {
//       aspect: "Arts & Crafts",
//       details: "The city is renowned for Chikankari embroidery, a delicate and intricate hand embroidery style. Lucknow also has a rich tradition of classical music, dance (especially Kathak), and Urdu poetry.",
//       imageUrl: "https://images.unsplash.com/photo-1605000797499-95a51c5269ae?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
//     }
//   ],
//   economy: [
//     {
//       sector: "IT and Startups",
//       info: "Lucknow is emerging as a tech hub with the establishment of IT parks like the Lucknow IT City and incubation centers. The state government's startup policy has encouraged numerous startups in sectors like e-commerce, edtech, and agritech.",
//       imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
//     },
//     {
//       sector: "Manufacturing",
//       info: "The city has a strong manufacturing base with industries like textiles, pharmaceuticals, and food processing. The nearby towns of Kanpur and Noida complement Lucknow's industrial ecosystem.",
//       imageUrl: "https://images.unsplash.com/photo-1513828583688-c52646db42da?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
//     }
//   ],
//   technology: [
//     {
//       field: "Smart City Projects",
//       description: "Under India's Smart Cities Mission, Lucknow is implementing projects like intelligent traffic management, smart lighting, e-governance solutions, and integrated command and control center to improve urban services.",
//       imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
//     },
//     {
//       field: "Digital Infrastructure",
//       description: "The city has seen rapid expansion of digital infrastructure with high-speed internet connectivity, digital payment systems, and online government services becoming widely available.",
//       imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
//     }
//   ]
// };

// const sectionIcons = {
//   'History': <FaHistory />,
//   'Transport': <FaBus />,
//   'Social Impact': <FaUsers />,
//   'Population': <FaChartLine />,
//   'Culture': <FaMusic />,
//   'Economy': <FaMoneyBillWave />,
//   'Technology': <FaLaptopCode />
// };

// const ViewCitydetailData = () => {
//   const [activeTab, setActiveTab] = useState('overview');
//   const [isScrolled, setIsScrolled] = useState(false);

//    const location = useLocation();
//   const { cityname, statee, country, id } = location.state || {};

//   console.log("Sherrr🦁", cityname , statee , country , id);

//   const dispatch = useDispatch();


//   useEffect(()=>{
//     var state = statee
//     dispatch(getAllCity({cityname, state, country}))
    
//   },[])

//   const {data , error, isLoading} = useSelector(s => s.getAllCity);

//   // console.log()

//   useEffect(() => {
//     const handleScroll = () => {
//       setIsScrolled(window.scrollY > 50);
      
//       // Update active tab based on scroll position
//       const sections = document.querySelectorAll('section[id]');
//       let currentSection = 'overview';
      
//       sections.forEach(section => {
//         const sectionTop = section.offsetTop - 100;
//         if (window.scrollY >= sectionTop) {
//           currentSection = section.id;
//         }
//       });
      
//       setActiveTab(currentSection);
//     };
    
//     window.addEventListener('scroll', handleScroll);
//     return () => window.removeEventListener('scroll', handleScroll);
//   }, []);

//   const scrollToSection = (sectionId) => {
//     const element = document.getElementById(sectionId);
//     if (element) {
//       const headerOffset = 80;
//       const elementPosition = element.getBoundingClientRect().top;
//       const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

//       window.scrollTo({
//         top: offsetPosition,
//         behavior: 'smooth'
//       });
      
//       setActiveTab(sectionId);
//     }
//   };

//   return (
//     <div className=" bg-gray-900 text-gray-100 font-sans"style={{
//       overflowY: 'scroll',
//       height: '80vh',
//       width: '100%',
//       scrollbarWidth: 'px',
//       msOverflowStyle: 'none'
//     }}>
//       {/* Hero Section */}
//       <div className="relative h-96 overflow-hidden">
//         <img 
//           src={cityData.city.imageUrl} 
//           alt={cityData.city.cityname} 
//           className="w-full h-full object-cover"
//         />
//         <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
//           <div className="text-center text-white px-4">
//             <h1 className="text-5xl font-bold mb-4 animate-fade-in">{cityData.city.cityname}</h1>
//             <p className="text-xl mb-6 max-w-2xl mx-auto">{cityData.city.description}</p>
//             <button 
//               onClick={() => scrollToSection('overview')}
//               className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-full transition-all duration-300 transform hover:scale-105"
//             >
//               Explore Lucknow
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Sticky Navigation */}
//       <div className={` top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-gray-800 shadow-lg py-2' : 'bg-transparent py-4'}`}>
//         <div className="container mx-auto px-4">
//           <nav className="flex overflow-x-auto scrollbar-hide space-x-6">
//             {Object.keys(sectionIcons).map((section) => {
//               const sectionId = section.toLowerCase().replace(' ', '-');
//               return (
//                 <button
//                   key={section}
//                   onClick={() => scrollToSection(sectionId)}
//                   className={`flex items-center whitespace-nowrap px-4 py-2 rounded-full transition-all ${activeTab === sectionId ? 'bg-blue-600 text-white' : 'hover:bg-gray-700'}`}
//                 >
//                   <span className="mr-2">{sectionIcons[section]}</span>
//                   {section}
//                 </button>
//               );
//             })}
//           </nav>
//         </div>
//       </div>

//       {/* Main Content */}
//       <div className="container mx-auto px-4 py-12">
//         {/* Overview Section */}
//         <Section id="overview" title="City Overview" icon={<FaMapMarkerAlt />}>
//           <div className="grid md:grid-cols-2 gap-8 items-center">
//             <div>
//               <img 
//                 src={cityData.city.imageUrl} 
//                 alt={cityData.city.cityname} 
//                 className="w-full rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300"
//               />
//             </div>
//             <div>
//               <h3 className="text-2xl font-semibold mb-4">About {cityData.city.cityname}</h3>
//               <p className="text-gray-300 mb-4">{cityData.city.description}</p>
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="bg-gray-800 p-4 rounded-lg shadow">
//                   <h4 className="font-semibold text-gray-200">Country</h4>
//                   <p className="text-gray-300">{cityData.city.country}</p>
//                 </div>
//                 <div className="bg-gray-800 p-4 rounded-lg shadow">
//                   <h4 className="font-semibold text-gray-200">State</h4>
//                   <p className="text-gray-300">{cityData.city.state}</p>
//                 </div>
//                 <div className="bg-gray-800 p-4 rounded-lg shadow">
//                   <h4 className="font-semibold text-gray-200">Latitude</h4>
//                   <p className="text-gray-300">{cityData.city.latitude}</p>
//                 </div>
//                 <div className="bg-gray-800 p-4 rounded-lg shadow">
//                   <h4 className="font-semibold text-gray-200">Longitude</h4>
//                   <p className="text-gray-300">{cityData.city.longitude}</p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </Section>

//         {/* History Section */}
//         <Section id="history" title="History" icon={<FaHistory />}>
//           <div className="grid md:grid-cols-2 gap-8">
//             {cityData.history.map((item, index) => (
//               <HistoryCard key={index} item={item} />
//             ))}
//           </div>
//         </Section>

//         {/* Transport Section */}
//         <Section id="transport" title="Transport" icon={<FaBus />}>
//           <div className="grid md:grid-cols-3 gap-6">
//             {cityData.transport.map((item, index) => (
//               <TransportCard key={index} item={item} />
//             ))}
//           </div>
//         </Section>

//         {/* Social Impact Section */}
//         <Section id="social-impact" title="Social Impact" icon={<FaUsers />}>
//           <div className="grid md:grid-cols-2 gap-8">
//             {cityData.socialImpact.map((item, index) => (
//               <ImpactCard key={index} item={item} />
//             ))}
//           </div>
//         </Section>

//         {/* Population Section */}
//         <Section id="population" title="Population" icon={<FaChartLine />}>
//           <div className="grid md:grid-cols-2 gap-8">
//             {cityData.population.map((item, index) => (
//               <PopulationCard key={index} item={item} />
//             ))}
//           </div>
//           <div className="mt-8 bg-gray-800 p-6 rounded-xl shadow">
//             <h3 className="text-xl font-semibold mb-4">Population Growth</h3>
//             <div className="h-64">
//               <PopulationChart populationData={cityData.population} />
//             </div>
//           </div>
//         </Section>

//         {/* Culture Section */}
//         <Section id="culture" title="Culture" icon={<FaMusic />}>
//           <div className="grid md:grid-cols-3 gap-6">
//             {cityData.culture.map((item, index) => (
//               <CultureCard key={index} item={item} />
//             ))}
//           </div>
//         </Section>

//         {/* Economy Section */}
//         <Section id="economy" title="Economy" icon={<FaMoneyBillWave />}>
//           <div className="grid md:grid-cols-2 gap-8">
//             {cityData.economy.map((item, index) => (
//               <EconomyCard key={index} item={item} />
//             ))}
//           </div>
//         </Section>

//         {/* Technology Section */}
//         <Section id="technology" title="Technology" icon={<FaLaptopCode />}>
//           <div className="grid md:grid-cols-2 gap-8">
//             {cityData.technology.map((item, index) => (
//               <TechCard key={index} item={item} />
//             ))}
//           </div>
//         </Section>
//       </div>
//     </div>
//   );
// };

// // Component for Section
// const Section = ({ id, title, icon, children }) => {
//   return (
//     <section id={id} className="mb-16 scroll-mt-20">
//       <div className="flex items-center mb-8">
//         <div className="text-blue-400 text-3xl mr-4">{icon}</div>
//         <h2 className="text-3xl font-bold text-gray-100">{title}</h2>
//       </div>
//       {children}
//     </section>
//   );
// };

// // Card Components
// const HistoryCard = ({ item }) => {
//   const [isExpanded, setIsExpanded] = useState(false);
  
//   return (
//     <div className="bg-gray-800 rounded-xl shadow-md overflow-hidden transition-all duration-300 h-full flex flex-col">
//       <div className="h-48 overflow-hidden">
//         <img 
//           src={item.imageUrl} 
//           alt={item.title} 
//           className="w-full h-full object-cover"
//         />
//       </div>
//       <div className="p-6 flex-grow flex flex-col">
//         <h3 className="text-xl font-semibold mb-2 text-gray-100">{item.title}</h3>
//         <p className={`text-gray-300 flex-grow ${isExpanded ? '' : 'line-clamp-3'}`}>{item.content}</p>
//         <button 
//           onClick={() => setIsExpanded(!isExpanded)}
//           className="mt-3 text-blue-400 hover:text-blue-300 font-medium self-start"
//         >
//           {isExpanded ? 'Read Less' : 'Read More'}
//         </button>
//       </div>
//     </div>
//   );
// };

// const TransportCard = ({ item }) => {
//   return (
//     <div className="bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
//       <img src={item.imageUrl} alt={item.type} className="w-full h-40 object-cover" />
//       <div className="p-5">
//         <div className="flex items-center mb-2">
//           <div className="bg-blue-900 bg-opacity-50 p-2 rounded-full mr-3">
//             <FaBus className="text-blue-400" />
//           </div>
//           <h3 className="text-lg font-semibold text-gray-100">{item.type}</h3>
//         </div>
//         <p className="text-gray-300">{item.details}</p>
//       </div>
//     </div>
//   );
// };

// const ImpactCard = ({ item }) => {
//   return (
//     <div className="bg-gray-800 rounded-xl shadow-md overflow-hidden flex flex-col md:flex-row">
//       <img src={item.imageUrl} alt={item.aspect} className="w-full md:w-1/3 h-48 md:h-auto object-cover" />
//       <div className="p-6 md:w-2/3">
//         <h3 className="text-xl font-semibold mb-3 text-gray-100">{item.aspect}</h3>
//         <p className="text-gray-300">{item.impact}</p>
//       </div>
//     </div>
//   );
// };

// const PopulationCard = ({ item }) => {
//   return (
//     <div className="bg-gray-800 rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow duration-300">
//       <h3 className="text-xl font-semibold mb-2 text-gray-100">Population in {item.year}</h3>
//       <p className="text-3xl font-bold text-blue-400 mb-3">{item.count.toLocaleString()}</p>
//       <p className="text-gray-300">{item.notes}</p>
//     </div>
//   );
// };

// const CultureCard = ({ item }) => {
//   return (
//     <div className="bg-gray-800 rounded-xl shadow-md overflow-hidden group">
//       <div className="relative overflow-hidden h-48">
//         <img 
//           src={item.imageUrl} 
//           alt={item.aspect} 
//           className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
//         />
//         <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-70"></div>
//         <h3 className="absolute bottom-4 left-4 text-white text-xl font-semibold">{item.aspect}</h3>
//       </div>
//       <div className="p-5">
//         <p className="text-gray-300">{item.details}</p>
//       </div>
//     </div>
//   );
// };

// const EconomyCard = ({ item }) => {
//   return (
//     <div className="bg-gray-800 rounded-xl shadow-md p-6 border-l-4 border-blue-500 hover:shadow-lg transition-shadow duration-300">
//       <h3 className="text-xl font-semibold mb-3 text-gray-100">{item.sector}</h3>
//       <p className="text-gray-300">{item.info}</p>
//     </div>
//   );
// };

// const TechCard = ({ item }) => {
//   const [isHovered, setIsHovered] = useState(false);
  
//   return (
//     <div 
//       className="relative rounded-xl overflow-hidden h-64 transition-all duration-500"
//       onMouseEnter={() => setIsHovered(true)}
//       onMouseLeave={() => setIsHovered(false)}
//     >
//       <img 
//         src={item.imageUrl} 
//         alt={item.field} 
//         className="w-full h-full object-cover transition-transform duration-500"
//         style={{ transform: isHovered ? 'scale(1.05)' : 'scale(1)' }}
//       />
//       <div className={`absolute inset-0 bg-black transition-all duration-500 ${isHovered ? 'bg-opacity-40' : 'bg-opacity-60'}`}></div>
//       <div className="absolute inset-0 p-6 flex flex-col justify-end">
//         <h3 className="text-white text-xl font-semibold mb-2 transition-all duration-300">{item.field}</h3>
//         <div className={`overflow-hidden transition-all duration-500 ${isHovered ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
//           <p className="text-gray-200 pt-2">
//             {item.description}
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// };

// // Chart Component using Chart.js
// const PopulationChart = ({ populationData }) => {
//   const chartRef = useRef(null);
  
//   useEffect(() => {
//     if (!chartRef.current) return;

//     const ctx = chartRef.current.getContext('2d');
    
//     // Sort population data by year
//     const sortedData = [...populationData].sort((a, b) => a.year - b.year);
    
//     const chart = new Chart(ctx, {
//       type: 'bar',
//       data: {
//         labels: sortedData.map(item => item.year.toString()),
//         datasets: [{
//           label: 'Population',
//           data: sortedData.map(item => item.count),
//           backgroundColor: 'rgba(56, 182, 255, 0.7)',
//           borderColor: 'rgba(56, 182, 255, 1)',
//           borderWidth: 1,
//           borderRadius: 4,
//           hoverBackgroundColor: 'rgba(56, 182, 255, 0.9)'
//         }]
//       },
//       options: {
//         responsive: true,
//         maintainAspectRatio: false,
//         plugins: {
//           legend: {
//             display: false
//           },
//           tooltip: {
//             callbacks: {
//               label: function(context) {
//                 return `Population: ${context.raw.toLocaleString()}`;
//               }
//             }
//           }
//         },
//         scales: {
//           y: {
//             beginAtZero: true,
//             ticks: {
//               callback: function(value) {
//                 return value.toLocaleString();
//               }
//             },
//             grid: {
//               color: 'rgba(255, 255, 255, 0.1)'
//             }
//           },
//           x: {
//             grid: {
//               display: false
//             }
//           }
//         }
//       }
//     });

//     return () => {
//       chart.destroy();
//     };
//   }, [populationData]);

//   return (
//     <div className="h-full w-full">
//       <canvas ref={chartRef} />
//     </div>
//   );
// };

// export default ViewCitydetailData;




// import React, { useState, useEffect, useRef } from 'react';
// import { FaMapMarkerAlt, FaHistory, FaBus, FaUsers, FaChartLine, FaMusic, FaMoneyBillWave, FaLaptopCode, FaExclamationTriangle } from 'react-icons/fa';
// import Chart from 'chart.js/auto';
// import { useLocation } from 'react-router-dom';
// import { getAllCity } from '../../../FeatureRedux/citydetailReducer/getCityDetail';
// import { useDispatch, useSelector } from 'react-redux';
// import Loader from '../../Loader/Loader';


