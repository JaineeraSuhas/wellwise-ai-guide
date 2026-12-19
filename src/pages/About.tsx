import Page from "@/components/Page";
import { Card } from "@/components/ui/card";

const About = () => (
  <Page title="Privacy and safety" intro="What happens to your information.">
    <Card className="p-6 space-y-4">
      <section>
        <h2 className="text-xl font-semibold">Your data</h2>
        <p>There are no accounts. Family profiles, the tracker, checkups and risk history stay in your browser; clearing site data removes them. Anyone who uses this browser can see them.</p>
        <p>Risk answers and questions are processed by this site's server and are not saved by the app. The hosting provider may keep technical logs.</p>
        <p>If AI answers are switched on, questions and photos you agree to send go to Google Gemini. Do not include names, ID numbers or faces.</p>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Medical disclaimer</h2>
        <p>This is an educational project, not a medical device. The risk model learned from a 2015 US survey and has not been validated for India. AI answers and photo descriptions can be wrong. See a doctor for diagnosis and treatment.</p>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Open source</h2>
        <p>
          The code is on <a className="text-primary underline" href="https://github.com/JaineeraSuhas/wellwise-ai-guide">GitHub</a> under the MIT licence.
          WHO fact-sheet text is used under CC BY-NC-SA 3.0 IGO.
        </p>
      </section>
    </Card>
  </Page>
);

export default About;
