/* Demo data. Friends, posts and comments refer to users by their position */

export const users = [
  [
    "Maya",
    "Torres",
    "p11.jpeg",
    "Austin, TX",
    "Product designer",
    "Designs apps by day, burns pancakes by morning.",
  ],
  [
    "Steve",
    "Ralph",
    "p3.jpeg",
    "New York, NY",
    "Architect",
    "Buildings, beanies and black coffee.",
  ],
  [
    "Owen",
    "Hart",
    "p4.jpeg",
    "Toronto, Canada",
    "Data scientist",
    "Will make a chart about it.",
  ],
  [
    "Amara",
    "Cole",
    "p6.jpeg",
    "London, UK",
    "Photographer",
    "Mostly portraits. Sometimes lunch.",
  ],
  [
    "Jane",
    "Doe",
    "p5.jpeg",
    "Salt Lake City, UT",
    "Teacher",
    "Year 4 teacher and festival regular.",
  ],
  [
    "Harvey",
    "Lim",
    "p7.jpeg",
    "Los Angeles, CA",
    "Wedding planner",
    "I cry at every single one.",
  ],
  [
    "Carly",
    "Vowel",
    "p8.jpeg",
    "Chicago, IL",
    "Sound engineer",
    "The one behind the mixing desk.",
  ],
  [
    "Jessica",
    "Dunn",
    "p9.jpeg",
    "Washington, DC",
    "Journalist",
    "Asks too many questions.",
  ],
].map(([firstName, lastName, picturePath, location, occupation, bio]) => ({
  firstName,
  lastName,
  email: `${firstName.toLowerCase()}@example.com`,
  picturePath,
  location,
  occupation,
  bio,
}));

export const friendships = [
  [0, 1],
  [0, 3],
  [0, 4],
  [1, 3],
  [1, 5],
  [3, 6],
  [4, 6],
  [5, 7],
];

/* [from, to] */
export const requests = [
  [6, 0],
  [2, 0],
];

/* Oldest first */
export const posts = [
  {
    author: 7,
    description: "Golden hour at the festival. Nobody wanted to leave.",
    picturePath: "post6.jpeg",
    likes: [4, 5, 6],
    comments: [[4, "I was standing about ten metres from here!"]],
  },
  {
    author: 5,
    description:
      "Balloons, petals and not one thing went wrong. A good Saturday.",
    picturePath: "post7.jpeg",
    likes: [0, 1, 3, 7],
    comments: [
      [1, "That floor looks amazing."],
      [5, "Took us six hours."],
    ],
  },
  {
    author: 2,
    description: "Hot take: most dashboards should have been one sentence.",
    likes: [0, 7],
    comments: [[7, "Which sentence, though?"]],
  },
  {
    author: 6,
    description:
      "Three months of planning for ninety seconds of fireworks. Worth it.",
    picturePath: "post5.jpeg",
    likes: [0, 3, 4, 7],
    comments: [[4, "You could hear it from the car park."]],
  },
  {
    author: 3,
    description: "Shot this for a café menu, then ate the subject.",
    picturePath: "post2.jpeg",
    likes: [0, 1, 6],
    comments: [
      [0, "Professional to the end."],
      [1, "Which café?"],
    ],
  },
  {
    author: 1,
    description: "Trying to eat something that isn't a sandwich. Day one.",
    picturePath: "post1.jpeg",
    likes: [3, 5],
    comments: [[3, "The light here is lovely."]],
  },
];

/* [from, to, text] */
export const messages = [
  [0, 3, "Are you free to shoot some portraits next week?"],
  [3, 0, "Thursday works. Morning light is best."],
  [1, 0, "Lunch on Friday?"],
];
