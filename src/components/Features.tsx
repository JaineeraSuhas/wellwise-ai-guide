import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Mic, Image, Calendar, Activity, Shield } from "lucide-react";
import featureVoice from "@/assets/feature-voice.jpg";
import featureImage from "@/assets/feature-image.jpg";
import featureCalendar from "@/assets/feature-calendar.jpg";

const features = [
  {
    icon: Mic,
    title: "Voice & Text Chat",
    to: "/chat",
    description: "Talk or type, in English, Hindi or Kannada",
    image: featureVoice,
  },
  {
    icon: Image,
    title: "Visual Analysis",
    to: "/scan",
    description: "Upload a photo of a rash or wound for an AI description",
    image: featureImage,
  },
  {
    icon: Calendar,
    title: "Vaccination Reminders",
    to: "/tracker",
    description: "Never miss a shot - keep your due dates in one list",
    image: featureCalendar,
  },
  {
    icon: Activity,
    title: "Risk Check",
    to: "/check",
    description: "Estimate diabetes risk with a trained model",
    image: featureVoice,
  },
  {
    icon: Shield,
    title: "Privacy First",
    to: "/about",
    description: "No account: your tracker stays on your device",
    image: featureImage,
  },
];

const Features = () => {
  return (
    <section id="features" className="py-20 px-4 bg-muted/30">
      <div className="container mx-auto">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Everything You Need for Better Health
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Simple health tools with an AI assistant
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {features.map((feature, index) => (
            <Link key={index} to={feature.to} className="block">
            <Card
              className="overflow-hidden hover-lift bg-card border-2 transition-all"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={feature.image} 
                  alt={feature.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                <div className="absolute bottom-4 left-4 w-14 h-14 rounded-xl bg-gradient-hero flex items-center justify-center">
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-2xl font-semibold mb-3">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
