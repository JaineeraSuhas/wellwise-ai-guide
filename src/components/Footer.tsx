import { Link } from "react-router-dom";
import { Heart } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-card border-t border-border py-12 px-4">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-hero flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold">HealthFit AI</span>
            </div>
            <p className="text-muted-foreground max-w-md">
              Your trusted AI health assistant for general health information, 
              risk checks and reminders.
            </p>
          </div>
          
        </div>
        
        {/* Bottom Bar */}
        <div className="pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p className="mb-2">
            <strong>Medical Disclaimer:</strong> HealthFit AI provides information for educational purposes only. 
            Always consult a licensed healthcare professional for medical advice.
          </p>
          <p>© {new Date().getFullYear()} HealthFit AI · <Link to="/about" className="underline">Privacy and safety</Link></p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
