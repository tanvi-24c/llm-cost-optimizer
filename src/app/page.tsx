import WorkloadForm from "@/components/WorkloadForm";
import { APP_NAME, TAGLINE } from "@/lib/brand";

export default function Home() {
  return (
    <>
      <h1>{APP_NAME}</h1>
      <p className="sub">{TAGLINE} Describe your workload, get an instant breakdown of cheaper models, caching and batch savings. No login. Your numbers stay in the link, not in a database.</p>
      <WorkloadForm />
      <p className="note">
        Prices come from official provider pages (see PRICING_SOURCES.md in the repo).
        Model quality tiers are provisional judgement calls. Estimates, not quotes.
      </p>
    </>
  );
}
