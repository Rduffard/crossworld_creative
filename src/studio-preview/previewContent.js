import engineeringArt from "./art/engineering.webp";
import gamesArt from "./art/games.webp";
import musicArt from "./art/music.webp";
import writingArt from "./art/writing.webp";
import communityArt from "./art/community.webp";

export const previewBase = "/studio-preview";
export const contact = "mailto:iroamm@gmail.com";

export const disciplines = [
  {
    id: "engineering",
    name: "Engineering",
    summary: "Software, infrastructure and quality engineering.",
    intro: "The applications and systems behind the studio’s work, from defect tracking to connected web demos.",
    art: engineeringArt,
    entries: [
      {
        title: "Squash",
        status: "Live project",
        body: "A full-stack project and defect management platform for teams organizing QA work. Built with React, Express and MongoDB.",
        links: [
          ["Project overview", "/dashboard/projects/squash"],
          ["Architecture and source", "https://github.com/rduffard/squash"],
          ["Video walkthrough", "https://drive.google.com/file/d/1DIwfEbfLLPEC31r-mL7Kx7jRrh3YA7Bg/view?usp=sharing"],
          ["Open Squash", "https://squash.crossworldcreative.com"],
        ],
      },
      {
        title: "WTWR",
        status: "Public demo",
        body: "A wardrobe application that suggests what to wear based on current weather. The React frontend connects to an Express backend and a weather API.",
        links: [["Project overview", "/dashboard/projects/wtwr"], ["Try the demo", "https://wtwr.crossworldcreative.com"]],
      },
      {
        title: "Crossworld Creative",
        status: "Live site",
        body: "The React studio site uses Vite, React Router and a GitHub Actions deployment to the Crossworld web host.",
        links: [["Project overview", "/dashboard/projects/crossworld"], ["Deployment source", "https://github.com/rduffard/crossworld_creative"]],
      },
    ],
  },
  {
    id: "games",
    name: "Games",
    summary: "Tabletop tools, prototypes and interactive worlds.",
    intro: "Explore the tabletop companion for an original world and follow game concepts under development.",
    art: gamesArt,
    entries: [
      {
        title: "Sanguine Archipelago",
        status: "Live tabletop companion",
        body: "Create character sheets and organize campaigns for a setting made up of fractured islands.",
        links: [["Project overview", "/dashboard/projects/archipelago"], ["Open the companion", "https://archipelago.crossworldcreative.com"]],
      },
      {
        title: "Loom",
        status: "In development",
        body: "A virtual tabletop project for shared roleplaying sessions. A public build is unavailable.",
        links: [["Project overview", "/dashboard/projects/loom"]],
      },
      {
        title: "Taxi Cop",
        status: "Game concept",
        body: "A science-fiction action concept that pairs noir with an unusual fare.",
        links: [["Explore the concept", "/dashboard/games/taxi-cop"]],
      },
    ],
  },
  {
    id: "music",
    name: "Music",
    summary: "Original compositions, bands and recordings.",
    intro: "Find the studio’s band projects and solo recordings. Interactive listening is planned for a future edition.",
    art: musicArt,
    entries: [
      { title: "Pale Shelter", status: "Band", links: [["Visit Pale Shelter", "https://paleshelter.crossworldcreative.com"]] },
      { title: "The Southern Implication", status: "Band", links: [["Visit The Southern Implication", "https://thesouthernimplication.crossworldcreative.com"]] },
      { title: "Solo projects", status: "Recordings and experiments", body: "No solo tracks have been published in the studio catalogue.", links: [["View solo projects", "/dashboard/music/solo-projects"]] },
    ],
  },
  {
    id: "writing",
    name: "Writing",
    summary: "Fiction, stories and worlds in development.",
    intro: "Long-form fiction and the places, people and conflicts that shape it.",
    art: writingArt,
    entries: [
      { title: "Taxi Cop", status: "Novel in progress", body: "A sci-fi noir story of grief and multiversal desperation set in the city of Bastion.", links: [["Explore Taxi Cop", "/dashboard/literature/taxi-cop"]] },
      { title: "Persona Non Grata", status: "Planned fiction", body: "An original writing project exploring identity and conflict.", links: [["Explore Persona Non Grata", "/dashboard/literature/persona-non-grata"]] },
    ],
  },
  {
    id: "community",
    name: "Community",
    summary: "Project discussions and studio announcements.",
    intro: "Find existing discussion spaces and see what’s planned for the studio community.",
    art: communityArt,
    entries: [
      { title: "Spaces and discussion threads", status: "Available", body: "Browse community spaces, recent threads and project discussions where they exist. Sign in to participate.", links: [["Browse Community", "/dashboard/community"]] },
      { title: "Development announcements", status: "Available", body: "Read selected development milestones from the studio’s projects.", links: [["Read development updates", "/studio-preview#updates"]] },
      { title: "Topic categories and chat rooms", status: "Planned", body: "A wider topic directory, dedicated project forums and live chat rooms are planned." },
    ],
  },
];

export const updates = [
  { date: "2026-12-03", day: "Dec 3", project: "Squash", note: "Improved touch targets and the layout of defect lists on narrow screens.", to: "/dashboard/projects/squash" },
  { date: "2026-11-30", day: "Nov 30", project: "Squash", note: "Added a shared Work Management board and tree.", to: "/dashboard/projects/squash" },
  { date: "2026-11-17", day: "Nov 17", project: "Sanguine Archipelago", note: "Rebuilt the character creator and player sheet.", to: "/dashboard/projects/archipelago" },
];
