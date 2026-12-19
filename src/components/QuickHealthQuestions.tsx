import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Activity, Heart, Brain, Pill, Thermometer, Stethoscope } from "lucide-react";

const healthQuestions = [
  {
    icon: Thermometer,
    title: "Symptoms Check",
    ask: "What are the symptoms of diabetes?",
    description: "Get guidance on your symptoms",
    color: "text-accent",
    bgColor: "bg-accent/10",
  },
  {
    icon: Pill,
    title: "Medications",
    ask: "How is high blood pressure treated?",
    description: "Ask about drug interactions",
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    icon: Heart,
    title: "Preventive Care",
    ask: "How can heart disease be prevented?",
    description: "Learn about screenings & vaccines",
    color: "text-red-500",
    bgColor: "bg-red-50 dark:bg-red-950/20",
  },
  {
    icon: Brain,
    title: "Mental Health",
    ask: "What are the signs of depression?",
    description: "Support for wellbeing",
    color: "text-purple-500",
    bgColor: "bg-purple-50 dark:bg-purple-950/20",
  },
  {
    icon: Activity,
    title: "Nutrition & Fitness",
    ask: "What is a healthy diet?",
    description: "Healthy lifestyle advice",
    color: "text-green-500",
    bgColor: "bg-green-50 dark:bg-green-950/20",
  },
  {
    icon: Stethoscope,
    title: "Lab Results",
    ask: "How is diabetes diagnosed?",
    description: "Understand your test results",
    color: "text-blue-500",
    bgColor: "bg-blue-50 dark:bg-blue-950/20",
  },
];

const QuickHealthQuestions = () => {
  return (
    <section className="py-20 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Quick Health Questions
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            General information from our AI health assistant
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {healthQuestions.map((question, index) => (
            <Link key={index} to={`/chat?q=${encodeURIComponent(question.ask)}`} className="block">
            <Card
              className="p-6 hover-lift cursor-pointer group border-2 transition-all bg-card/50 backdrop-blur-sm"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className={`w-16 h-16 rounded-2xl ${question.bgColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <question.icon className={`w-8 h-8 ${question.color}`} />
              </div>
              <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                {question.title}
              </h3>
              <p className="text-muted-foreground">
                {question.description}
              </p>
            </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default QuickHealthQuestions;
