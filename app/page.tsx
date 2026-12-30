import { Contact } from "@/components/contact";
import { Experience } from "@/components/experience/experience";
import { Footer } from "@/components/footer";
import { GitHubSection } from "@/components/github/github-section";
import { Hero } from "@/components/hero";
import { Leadership } from "@/components/leadership";
import { Nav } from "@/components/nav";
import { Projects } from "@/components/projects";
import { Skills } from "@/components/skills";

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <Experience />
        <Projects />
        <GitHubSection />
        <Skills />
        <Leadership />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
