import { Footer } from "@/components/Footer";
import { MarketingHeader } from "@/components/marketing/MarketingHeader";
import { HomeContent } from "@/components/HomeContent";
import { RedirectIfAuthenticated } from "@/components/RedirectIfAuthenticated";

export default function Home() {
  return (
    <RedirectIfAuthenticated>
      <MarketingHeader />
      <main className="flex-1">
        <HomeContent />
      </main>
      <Footer />
    </RedirectIfAuthenticated>
  );
}
