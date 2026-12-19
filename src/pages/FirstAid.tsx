import Page from "@/components/Page";
import { Card } from "@/components/ui/card";

const NUMBERS: [string, string][] = [
  ["112", "Any emergency"],
  ["108", "Ambulance (most states)"],
  ["14416", "Tele-MANAS mental health support"],
];

const GUIDES: { title: string; steps: string[] }[] = [
  { title: "Not breathing normally (adult CPR)", steps: ["Call 112 and put the phone on speaker.", "Push hard in the centre of the chest, 100 to 120 times a minute, about 5 to 6 cm deep.", "If trained, give 2 breaths after every 30 pushes. If not, keep pushing without stopping.", "Continue until help arrives or the person starts breathing."] },
  { title: "Possible heart attack", steps: ["Call 112 at once.", "Sit the person down and keep them calm.", "Do not let them walk or drive themselves.", "If they stop breathing normally, start CPR."] },
  { title: "Possible stroke", steps: ["Look for a drooping face, a weak arm or slurred speech.", "Call 112 immediately and note the time it started.", "Give no food, drink or medicine."] },
  { title: "Choking (adult who cannot cough or speak)", steps: ["Bend them forward and give up to 5 firm blows between the shoulder blades.", "Then give up to 5 quick upward thrusts just above the navel.", "Repeat, and call 112. If they collapse, start CPR."] },
  { title: "Heavy bleeding", steps: ["Press firmly on the wound with a clean cloth.", "Do not remove anything stuck in it; press around it.", "Keep pressing and call 112."] },
  { title: "Burns and scalds", steps: ["Cool under running water for 20 minutes.", "Remove rings or clothing nearby unless stuck to the skin.", "Cover loosely with cling film or a clean cloth.", "No ice, butter, oil or toothpaste. Do not burst blisters.", "Large, deep, face, genital, chemical or electrical burns: call 112."] },
  { title: "Snake bite", steps: ["Call 112 or go to hospital immediately.", "Keep the person calm and the bitten part still.", "Do not cut, suck or tie anything tightly around the bite.", "Do not give aspirin or ibuprofen."] },
  { title: "Fits (seizure)", steps: ["Move hard objects away and cushion the head.", "Do not hold them down or put anything in the mouth.", "When it stops, turn them on their side.", "Call 112 if it lasts over 5 minutes, repeats, or is their first."] },
  { title: "Heat stroke", steps: ["Call 112.", "Move them to shade and remove extra clothing.", "Cool with water and a fan, and cold packs at the neck and armpits."] },
  { title: "Dengue warning signs", steps: ["Go to hospital if there is severe stomach pain, repeated vomiting, bleeding gums or nose, or unusual tiredness or restlessness.", "Avoid aspirin and ibuprofen if dengue is possible."] },
];

const FirstAid = () => (
  <Page title="First aid and emergencies" intro="Call for help first. These steps do not replace first-aid training.">
    <div className="grid gap-3 sm:grid-cols-3">
      {NUMBERS.map(([number, label]) => (
        <a key={number} href={`tel:${number}`}>
          <Card className="border-2 border-red-600 p-4 text-center">
            <p className="text-3xl font-bold text-red-700">{number}</p>
            <p className="text-sm">{label}</p>
          </Card>
        </a>
      ))}
    </div>
    {GUIDES.map((guide) => (
      <Card key={guide.title} className="p-4">
        <details>
          <summary className="cursor-pointer text-lg font-semibold">{guide.title}</summary>
          <ol className="list-decimal space-y-1 pl-6 pt-2">{guide.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        </details>
      </Card>
    ))}
  </Page>
);

export default FirstAid;
