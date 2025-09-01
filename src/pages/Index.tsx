import { useEffect } from "react";
import HeroSection from "@/components/HeroSection";
import Navigation from "@/components/Navigation";
import EnterpriseBar from "@/components/EnterpriseBar";
import ValuePropositions from "@/components/ValuePropositions";
import StoryConnector from "@/components/StoryConnector";
import ArchitectureFlow from "@/components/ArchitectureFlow";
import PricingSection from "@/components/PricingSection";
import VoiceChatDemo from "@/components/VoiceChatDemo";
import FinalCTA from "@/components/FinalCTA";

const Index = () => {
  useEffect(() => {
    // Redirect to the landing page
    window.location.href = 'http://localhost:3001';
  }, []);

  return (
    <main className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <p className="text-lg text-muted-foreground">Redirecting to the main page...</p>
      </div>
    </main>
  );
};

export default Index;
