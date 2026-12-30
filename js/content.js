/* DJS BEATS - all club content lives in this file.
   Edit the text between quotes. Leave image / audioUrl / videoUrl as "" to show a labelled placeholder.
   To use a real file, put it in an assets/ folder and write e.g. image: "assets/event-1.jpg".
   Field names mirror the Phase 2 Sanity content model. EVERYTHING BELOW IS SAMPLE CONTENT. */
window.DJS = {
  settings: {
    name: "DJS Beats",
    tagline: "WE WORSHIP MUSIC",
    foundingYear: 2016,
    contactEmail: "hello@example.com",
    social: { instagram: "https://www.instagram.com/", youtube: "https://www.youtube.com/" },
    featuredReel: "https://www.instagram.com/"   // paste the latest Reel link here
  },

  /* Add one entry at the TOP each month. The newest month that has started is shown automatically. */
  musicianOfTheMonth: [
    { month: 12, year: 2026, artist: "Artist Name", role: "Lead vocals", genre: "Indie and Hindustani fusion",
      photo: "", bio: "Two or three lines about this month's musician: how they found music, what they play in the club, and the moment this year when the room went quiet for them.",
      quote: "I don't perform a song. I stay inside it until it lets me go.",
      trackId: "t1", socialLink: "https://www.instagram.com/" }
  ],

  /* Events dated in the future appear under Upcoming; past dates move to the timeline by themselves.
     category: Intra Beats | Open Mic | Jamming Sessions | Outdoor Events | Collaborations */
  events: [
    { slug: "first-jam", title: "The first jam", category: "Jamming Sessions", date: "2016-08-19", venue: "Music room", description: "Sample entry. A borrowed amp, a few friends and no setlist.", artists: ["Founding members"], coverImage: "", gallery: 3, videoUrl: "", highlights: ["The first time the club played together"] },
    { slug: "open-mic-2019", title: "Open Mic Night", category: "Open Mic", date: "2019-02-14", venue: "College quadrangle", description: "Sample entry. First-time performers took the mic alongside the core team.", artists: ["Artist 1", "Artist 2"], coverImage: "", gallery: 4, videoUrl: "", highlights: ["14 first-time performers", "A sing-along finale"] },
    { slug: "online-jam-2021", title: "Bedroom Sessions", category: "Collaborations", date: "2021-05-08", venue: "Online", description: "Sample entry. Parts recorded at home and stitched into one song.", artists: ["Artist 3", "Artist 4"], coverImage: "", gallery: 3, videoUrl: "", highlights: ["One song, many bedrooms"] },
    { slug: "intra-2023", title: "Intra Beats", category: "Intra Beats", date: "2023-09-22", venue: "Seminar hall", description: "Sample entry. The club's own showcase across departments.", artists: ["Band A", "Band B", "Band C"], coverImage: "", gallery: 6, videoUrl: "", highlights: ["Three new bands formed", "Percussion face-off"], featured: true },
    { slug: "retreat-2024", title: "Beats Retreat", category: "Outdoor Events", date: "2024-12-07", venue: "Retreat venue", description: "Sample entry. Two days of writing, jamming and late-night harmonies away from campus.", artists: ["Whole club"], coverImage: "", gallery: 8, videoUrl: "", highlights: ["An original written overnight", "Sunrise set"], featured: true },
    { slug: "monsoon-2025", title: "Monsoon Unplugged", category: "Open Mic", date: "2025-07-18", venue: "Amphitheatre", description: "Sample entry. Acoustic sets while it rained.", artists: ["Artist 5", "Artist 6"], coverImage: "", gallery: 5, videoUrl: "", highlights: ["Fully acoustic", "Audience requests round"] },
    { slug: "collab-2026", title: "Crossover Night", category: "Collaborations", date: "2026-03-13", venue: "Auditorium", description: "Sample entry. Musicians and dancers built one set together.", artists: ["DJS Beats", "Partner club"], coverImage: "", gallery: 5, videoUrl: "", highlights: ["First dance and music collaboration"] },
    { slug: "rooftop-2026", title: "Rooftop Jam", category: "Jamming Sessions", date: "2026-10-09", venue: "Terrace", description: "Sample entry. New members met the club the only way that matters.", artists: ["New batch"], coverImage: "", gallery: 4, videoUrl: "", highlights: ["20 new members played"] },
    { slug: "open-mic-jan", title: "New Year Open Mic", category: "Open Mic", date: "2027-01-22T17:00", venue: "College quadrangle", description: "Sample entry. Bring one song. Any language, any instrument.", artists: ["Open to all"], coverImage: "", gallery: 0, videoUrl: "", highlights: [], featured: true },
    { slug: "intra-2027", title: "Intra Beats 2027", category: "Intra Beats", date: "2027-02-12T16:00", venue: "Seminar hall", description: "Sample entry. The club's flagship showcase returns.", artists: ["Club bands"], coverImage: "", gallery: 0, videoUrl: "", highlights: [], featured: true },
    { slug: "lawn-2027", title: "Sunset on the Lawn", category: "Outdoor Events", date: "2027-03-05T17:30", venue: "Main lawn", description: "Sample entry. An evening set in the open air.", artists: ["Acoustic ensemble"], coverImage: "", gallery: 0, videoUrl: "", highlights: [], featured: true },
    { slug: "jam-2027", title: "Monthly Jam", category: "Jamming Sessions", date: "2027-01-08T15:00", venue: "Music room", description: "Sample entry. No setlist, no audition.", artists: ["Members"], coverImage: "", gallery: 0, videoUrl: "", highlights: [] },
    { slug: "collab-2027", title: "Words and Chords", category: "Collaborations", date: "2027-04-02T18:00", venue: "Auditorium", description: "Sample entry. Poets and musicians share a set.", artists: ["DJS Beats", "Partner club"], coverImage: "", gallery: 0, videoUrl: "", highlights: [] }
  ],

  /* Shown as nodes on the About page spine. */
  milestones: [
    { year: "2016", title: "Founding year", text: "A handful of students decide the college needs a place for music." },
    { year: "2016", title: "First jam", text: "No setlist. Nobody wanted to leave." },
    { year: "2018", title: "First win", text: "The first trophy comes home from an inter-college band event." },
    { year: "2024", title: "Beats Retreat", text: "Two days away from campus, spent writing and playing." },
    { year: "2025", title: "Trinity Carnival", text: "The club takes its sound to Trinity Carnival." },
    { year: "2026", title: "Present day", text: "Still here, still loud, still listening." }
  ],

  team: [
    { name: "Member name", role: "President", instrument: "Guitar", photo: "", quote: "Come with whatever you have. We'll tune it together." },
    { name: "Member name", role: "Vice President", instrument: "Vocals", photo: "", quote: "The best rehearsal is the one that runs over." },
    { name: "Member name", role: "Music Director", instrument: "Keys", photo: "", quote: "Silence is part of the arrangement." },
    { name: "Member name", role: "Events Head", instrument: "Percussion", photo: "", quote: "If the chairs are moving, we did it right." }
  ],

  /* position: 1, 2 or 3 (other numbers count as a finalist) */
  achievements: [
    { competition: "Battle of Bands", organiser: "Organiser name", year: 2018, category: "Band", team: "Band name", position: 1, image: "", videoUrl: "", hallOfFame: true },
    { competition: "Acoustic Duet", organiser: "Organiser name", year: 2019, category: "Duet", team: "Duo name", position: 2, image: "", videoUrl: "" },
    { competition: "Solo Vocals", organiser: "Organiser name", year: 2022, category: "Solo", team: "Artist name", position: 1, image: "", videoUrl: "" },
    { competition: "Trinity Carnival", organiser: "Organiser name", year: 2025, category: "Band", team: "Band name", position: 1, image: "", videoUrl: "", hallOfFame: true },
    { competition: "Instrumental Ensemble", organiser: "Organiser name", year: 2025, category: "Ensemble", team: "Ensemble name", position: 3, image: "", videoUrl: "" },
    { competition: "Inter-college Fest", organiser: "Organiser name", year: 2026, category: "Band", team: "Band name", position: 1, image: "", videoUrl: "", hallOfFame: true }
  ],

  /* category: Live Performances | Jamming | Behind the Scenes | Artists | Events | Retreats | College Memories */
  gallery: [
    ["Opening night","Live Performances"],["Circle jam","Jamming"],["Soundcheck","Behind the Scenes"],["Vocalist portrait","Artists"],["Intra Beats","Events"],["Retreat morning","Retreats"],["Corridor song","College Memories"],["Final chorus","Live Performances"],["Cajon and keys","Jamming"],["Tuning up","Behind the Scenes"],["Guitarist portrait","Artists"],["Open mic queue","Events"],["Bonfire set","Retreats"],["Farewell","College Memories"]
  ].map(([title, category]) => ({ title, category, image: "", videoUrl: "", date: "2026" })),

  /* category: Cover Performances | Original Compositions | Collaborations | Live Recordings | Featured Performances
     audioUrl "" plays a soft synthetic placeholder tone. */
  tracks: [
    { id: "t1", title: "Latest club track", artist: "DJS Beats", category: "Original Compositions", cover: "", audioUrl: "", externalLink: "", featured: true },
    { id: "t2", title: "Unplugged medley", artist: "Artist 1 and Artist 2", category: "Cover Performances", cover: "", audioUrl: "", externalLink: "" },
    { id: "t3", title: "Raga on six strings", artist: "Artist 3", category: "Cover Performances", cover: "", audioUrl: "", externalLink: "" },
    { id: "t4", title: "Night bus home", artist: "Band A", category: "Original Compositions", cover: "", audioUrl: "", externalLink: "" },
    { id: "t5", title: "Two clubs, one groove", artist: "DJS Beats x Partner club", category: "Collaborations", cover: "", audioUrl: "", externalLink: "" },
    { id: "t6", title: "Retreat sunrise take", artist: "Whole club", category: "Live Recordings", cover: "", audioUrl: "", externalLink: "" },
    { id: "t7", title: "Carnival closing set", artist: "Band name", category: "Featured Performances", cover: "", audioUrl: "", externalLink: "" }
  ],
  playlists: [
    { title: "Rehearsal room", note: "What plays before anyone tunes", trackIds: ["t2","t3","t4"] },
    { title: "Stage favourites", note: "Songs the room sings back", trackIds: ["t7","t5","t6"] }
  ],

  /* formUrl: paste a Tally or Google Forms link */
  recruitment: [
    { id: "strings", world: "Strings", roles: "Acoustic guitar, electric guitar, bass, violin, ukulele, sitar", requirements: "Bring your instrument and one piece you love.", audition: "Audition dates to be announced.", note: "I joined knowing four chords. Nobody counted.", formUrl: "" },
    { id: "vocals", world: "Vocals", roles: "Lead, harmony, rap, beatbox, choir", requirements: "Prepare two short pieces in contrasting moods. Any language.", audition: "Audition dates to be announced.", note: "The first harmony that locked is why I stayed.", formUrl: "" },
    { id: "percussion", world: "Percussion", roles: "Drums, cajon, tabla, dholak, auxiliary percussion", requirements: "Hold a steady groove and show one variation.", audition: "Audition dates to be announced.", note: "You learn to listen before you learn to hit.", formUrl: "" },
    { id: "keys", world: "Keys", roles: "Piano, synth, harmonium, arrangement", requirements: "Play one piece and follow a simple chord progression.", audition: "Audition dates to be announced.", note: "Keys hold the floor so everyone else can fly.", formUrl: "" },
    { id: "others", world: "Others", roles: "Production, sound, event management, design, photo and video, social media", requirements: "Show anything you have made or organised.", audition: "A short conversation with the core team.", note: "I don't play a note. The show still needs me.", formUrl: "" }
  ],

  rewind: {
    year: 2026,
    stats: [
      { label: "events conducted", value: 18, description: "From open mics to retreats" },
      { label: "artists involved", value: 120, description: "Every voice and every hand" },
      { label: "performances", value: 64, description: "On campus and beyond" },
      { label: "audience reached", value: 5000, description: "People who listened" }
    ],
    memorableEvent: "Crossover Night",
    featuredArtist: "Artist Name",
    genres: ["Indie", "Rock", "Hindustani", "Sufi", "Pop", "Hip-hop", "Jazz"],
    moments: ["A new batch played on the terrace", "Musicians and dancers shared one set", "A trophy from the inter-college fest"]
  }
};
