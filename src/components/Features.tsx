import { Card } from "@/components/ui/card";
import { Mic, Image, Calendar, Globe, Shield } from "lucide-react";
import featureVoice from "@/assets/feature-voice.jpg";
import featureImage from "@/assets/feature-image.jpg";
import featureCalendar from "@/assets/feature-calendar.jpg";

const features = [
  {
    icon: Mic,
    title: "Voice & Text Chat",
    description: "Talk or type - get instant responses with natural conversation flow",
    image: featureVoice,
  },
  {
    icon: Image,
    title: "Visual Analysis",
    description: "Upload photos of rashes, wounds, or symptoms for AI-powered assessment",
    image: featureImage,
  },
  {
    icon: Calendar,
    title: "Vaccination Reminders",
    description: "Never miss a shot - keep your due dates in one list",
    image: featureCalendar,
  },
  {
    icon: Globe,
    title: "Multilingual Support",
    description: "Chat in English, Spanish or French",
    image: featureVoice,
  },
  {
    icon: Shield,
    title: "Privacy First",
    description: "Each account can only read its own data",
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
            <Card
              key={index}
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
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
