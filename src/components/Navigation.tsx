import { Button } from "@/components/ui/button";
import { Heart, Menu } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  return <nav className="fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-md border-b border-border/50 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-gradient-hero flex items-center justify-center group-hover:scale-110 transition-transform">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold">HealthFit AI</span>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-6">
            <Link to="/checkup" className="hover:text-primary">Checkup</Link>
            <Link to="/bmi" className="hover:text-primary">BMI</Link>
            <Link to="/first-aid" className="hover:text-primary">First aid</Link>
            <Link to="/chat" className="hover:text-primary">Ask</Link>
            <Link to="/scan" className="hover:text-primary">Photo scan</Link>
            <Link to="/tracker" className="hover:text-primary">Tracker</Link>
            <a href="#features" className="text-foreground hover:text-primary transition-colors">
              Features
            </a>
          </div>
          
          {/* CTA Button */}
          <div className="hidden lg:block">
            <Link to="/check">
              <Button className="bg-primary hover:bg-primary-hover text-primary-foreground rounded-xl">
                Check My Risk
              </Button>
            </Link>
          </div>
          
          {/* Mobile Menu Button */}
          <button className="lg:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            <Menu className="w-6 h-6" />
          </button>
        </div>
        
        {/* Mobile Menu */}
        {isMenuOpen && <div className="lg:hidden py-4 border-t border-border/50 animate-fade-in">
            <div className="flex flex-col gap-4">
              <Link to="/checkup">Checkup</Link>
              <Link to="/bmi">BMI</Link>
              <Link to="/first-aid">First aid</Link>
              <Link to="/chat">Ask</Link>
              <Link to="/scan">Photo scan</Link>
              <Link to="/tracker">Tracker</Link>
              <a href="#features" className="text-foreground hover:text-primary transition-colors">
                Features
              </a>
              <Button asChild className="bg-primary hover:bg-primary-hover text-primary-foreground rounded-xl w-full">
                <Link to="/check">Check My Risk</Link>
              </Button>
            </div>
          </div>}
      </div>
    </nav>;
};
export default Navigation;