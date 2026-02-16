import HeroSection from '../components/HeroSection';
import FeaturedJobs from '../components/FeaturedJobs';
import StatsSection from '../components/StatsSection';
import HowItWorks from '../components/HowItWorks';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar'; // Adjusted import to match the file structure
const HomePage = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <HeroSection />
      <StatsSection />
      <FeaturedJobs />
      <HowItWorks />
      <Footer />
    </div>
  );
};

export default HomePage;