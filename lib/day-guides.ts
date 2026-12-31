import type { TourPackage } from "../data/packages";

// Evergreen editorial pages have their own URL space. Admin articles keep their
// slugs and pagination, and the catalogue remains the only source of departures.
export const dayGuides = [
  {
    slug: "saputara-waghai-from-surat",
    title: "Saputara and Waghai from Surat in one day",
    description: "Plan a Surat to Saputara day trip with Waghai Botanical Garden, the lake and a viewpoint. Check the boarding night, meals and optional costs.",
    summary: "A late-night departure can put you in the hills for a full day. Here’s how to plan the garden walk, a lakeside break and a viewpoint without rushing the group.",
    category: "Gujarat day trips",
    image: "/banners/saputara.webp",
    alt: "Saputara Lake surrounded by the green hills of the Dangs",
    match: /^(?=.*\bsaputara\b)(?=.*\bwaghai\b)/i,
    route: "Saputara and Waghai",
    body: `## Which night should you board in Surat?
Look at the date **and** the time beside your departure. If the ticket says Wednesday at 11.30 pm, you need to be at the pickup point on Wednesday night. The sightseeing day is Thursday. Confirm the return time before making plans for Friday morning.
The route pairs two different stops in the Dangs. At Waghai the best part is a slow walk among the trees. In Saputara you’ll want time by the water and a clear view across the hills. Ask the tour leader which stop comes first on your date.
## What to look for at Waghai Botanical Garden
Pick one section to explore together. Look for the labels beside the plants and see how many familiar trees you can identify before reading their names. With children, try finding a plant they recognise from the kitchen and one they have never seen before.
Before you start, agree on a meeting point near the entrance. If someone in your group prefers a short walk, they can head back without losing track of the bus.
## How much can you fit around Saputara Lake?
Make the lake your anchor stop. If you’re considering a boat ride, ask how long the queue is and count the walk back to the bus as part of your break. A lakeside walk is a good choice if you’d prefer to keep the group together.
For a hill view, check which viewpoint the bus will reach. A stop called Sunset Point doesn’t guarantee a sunset visit. Your departure time and the cloud cover both matter.
## What should the day cost?
Check the current seat fare first. The listed trip includes breakfast and dinner. Set aside money for lunch, sightseeing and any optional activities. Check the inclusions again for the date you choose.
- Save the pickup pin and the tour leader’s number before leaving home.
- Carry a light layer for the early morning, comfortable walking shoes and water.
- Confirm the boarding date, return window and number of seats in one message.
For more on the stops, see Gujarat Tourism’s [Waghai Botanical Garden](https://gujarattourism.com/south-zone/dang/waghai-botanical-gardens.html) and [Saputara Lake](https://gujarattourism.com/south-zone/dang/saputara-lake.html) guides.`,
  },
  {
    slug: "statue-of-unity-poicha-from-surat",
    title: "Statue of Unity and Poicha from Surat in one day",
    description: "Plan a Surat to Statue of Unity day trip with Poicha and Garudeshwar. Check entry tickets, viewing gallery slots, meals and the group return time.",
    summary: "The most important detail is the time your bus reaches Ekta Nagar. Confirm it before buying a timed ticket, especially if the morning includes temple visits.",
    category: "Gujarat day trips",
    image: "/banners/statueofunity.webp",
    alt: "The Statue of Unity rising above the Narmada at Ekta Nagar",
    match: /^(?=.*\bstatue of unity\b)(?=.*\bpoicha\b)/i,
    route: "Statue of Unity and Poicha",
    body: `## What does the bus fare cover?
For the Mahadev day trip from Surat, the listed seat fare covers bus travel, breakfast, lunch and dinner. **Entry and sightseeing are separate.** Before comparing prices for your family, add the admission choices for each person to the transport fare.
## Why the morning route matters
The itinerary combines darshan at Gumandev, Harsiddhi Mata, Poicha and Garudeshwar with an afternoon visit to the Statue of Unity. Ask which temple the bus will visit last and when the group expects to reach the monument. Stop lengths and the order can change on the day.
A morning admission slot could overlap with the temple visits. Even an afternoon ticket can be too early if it leaves no time to get from the bus drop-off to the entrance.
## Choosing a ticket at Ekta Nagar
Start with the [official Statue of Unity booking portal](https://www.soutickets.in/). Select your visit date and read exactly what each ticket includes. If the view from inside the statue matters to you, look specifically for viewing gallery access.
- Ask the operator whether you should arrange tickets individually or with the group.
- Check that the same time slot is available for everyone who wants to go up.
- Allow time for the walk, local transport, security and the queue.
- Keep a copy of your ticket on your phone and note the bus meeting point.
If one person wants to visit the gallery while others prefer the museum, agree on a place to meet afterwards. Choose a landmark you can all recognise.
## A message to send before booking
> We’re travelling from Surat on our chosen date. What time do you expect to reach the Statue of Unity, which entry slot works for the group, and when do we leave for Surat?
Once you have those answers, decide whether to add another attraction. Check [Gujarat Tourism’s visitor guide](https://gujarattourism.com/central-zone/narmada/statue-of-unity.html) for ideas and keep the group’s return time in mind.`,
  },
];

export function guideForTour(tour: Pick<TourPackage, "title">) {
  return dayGuides.find(guide => guide.match.test(tour.title));
}
