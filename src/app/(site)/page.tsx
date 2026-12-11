import { HomeView } from "@/components/HomeView";
import { getContent } from "@/lib/content";

export default async function Home() {
  return <HomeView c={await getContent()} />;
}
