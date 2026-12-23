import { Hero } from "@/app/components/hero/Hero";
import { Story } from "@/app/components/story/Story";
import { PingGame } from "@/app/components/game/PingGame";
import { Onboarding } from "@/app/components/onboarding/Onboarding";
import { Footer } from "@/app/components/footer/Footer";

export default function Home() {
  return (
    <main>
      <Hero />
      <Story />
      <PingGame />
      <Onboarding />
      <Footer />
    </main>
  );
}
