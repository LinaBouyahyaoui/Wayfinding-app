// Campus locations with coordinates and categories
// Categories: academic, administrative, residential, dining, sports, library, religious, parking, other

export const LOCATIONS = [
  // Academic Buildings
  {
    id: "building-1",
    name: "Building 1",
    nameAlt: "Business Office / Registrar",
    category: "administrative",
    coordinates: { latitude: 33.53892361681852, longitude: -5.105845624479405 },
    entrances: [
      {
        name: "Business Office",
        coordinates: {
          latitude: 33.53892361681852,
          longitude: -5.105845624479405,
        },
      },
      {
        name: "Globe Entrance",
        coordinates: {
          latitude: 33.538686008869725,
          longitude: -5.105912845863102,
        },
      },
      {
        name: "Registrar & Financial Aid",
        coordinates: {
          latitude: 33.53864035486618,
          longitude: -5.106175507226642,
        },
      },
    ],
    description:
      "Administrative building housing Business Office, Registrar, and Financial Aid",
  },
  {
    id: "building-2",
    name: "Building 2",
    nameAlt: "Administration",
    category: "administrative",
    coordinates: { latitude: 33.53909149933441, longitude: -5.106382815572135 },
    description: "Administration building with Store, Cafeteria, and SAO",
  },
  {
    id: "building-2-store",
    name: "Store (Building 2)",
    nameAlt: "Campus Store / Shop",
    category: "other",
    coordinates: { latitude: 33.53909149933441, longitude: -5.106382815572135 },
    description: "Campus store in Building 2",
  },
  {
    id: "building-2-cafeteria",
    name: "Cafeteria (Building 2)",
    category: "dining",
    coordinates: { latitude: 33.53909149933441, longitude: -5.106382815572135 },
    description: "Cafeteria in Building 2",
  },
  {
    id: "building-2-sao",
    name: "SAO (Building 2)",
    nameAlt: "SAO + DSA",
    category: "administrative",
    coordinates: { latitude: 33.53909149933441, longitude: -5.106382815572135 },
    description: "Student Affairs Office in Building 2",
  },
  {
    id: "building-3",
    name: "Building 3",
    nameAlt: "Student Center",
    category: "dining",
    coordinates: { latitude: 33.539242155712074, longitude: -5.10576719952172 },
    entrances: [
      {
        name: "Main Entrance",
        coordinates: {
          latitude: 33.539242155712074,
          longitude: -5.10576719952172,
        },
      },
      {
        name: "Cafeteria",
        coordinates: {
          latitude: 33.53926203729478,
          longitude: -5.1060461324505475,
        },
      },
      {
        name: "SAO + DSA",
        coordinates: {
          latitude: 33.53916523963241,
          longitude: -5.106178918797616,
        },
      },
      {
        name: "AUI Store",
        coordinates: {
          latitude: 33.53909698169997,
          longitude: -5.106257398904685,
        },
      },
      {
        name: "Food Shop",
        coordinates: {
          latitude: 33.53897373807775,
          longitude: -5.106395023447582,
        },
      },
    ],
    description:
      "Student Center with cafeteria, student services, and AUI store",
  },
  {
    id: "building-4",
    name: "Building 4",
    nameAlt: "School of Business Administration",
    category: "academic",
    coordinates: { latitude: 33.53915114070367, longitude: -5.107610063376964 },
    description: "School of Business Administration",
  },
  {
    id: "building-5",
    name: "Building 5",
    nameAlt: "School of Humanities",
    category: "academic",
    coordinates: { latitude: 33.53863462816516, longitude: -5.107143892985811 },
    description: "School of Humanities and Social Sciences",
  },
  {
    id: "building-6",
    name: "Building 6",
    nameAlt: "School of Science & Engineering",
    category: "academic",
    coordinates: { latitude: 33.538399871619234, longitude: -5.10747996403923 },
    entrances: [
      {
        name: "Main Entrance",
        coordinates: {
          latitude: 33.538399871619234,
          longitude: -5.10747996403923,
        },
      },
      {
        name: "Other Entrance",
        coordinates: {
          latitude: 33.538255856588,
          longitude: -5.107208459982615,
        },
      },
    ],
    description: "School of Science and Engineering",
  },
  {
    id: "building-7",
    name: "Building 7",
    category: "academic",
    coordinates: { latitude: 33.53784797403814, longitude: -5.107771808160842 },
    description: "Academic building",
  },
  {
    id: "building-8",
    name: "Building 8",
    category: "academic",
    coordinates: {
      latitude: 33.538752732175574,
      longitude: -5.108072801828146,
    },
    description: "Academic building",
  },
  {
    id: "building-8b",
    name: "Building 8B",
    category: "academic",
    coordinates: { latitude: 33.53838285826206, longitude: -5.108072215568818 },
    description: "Academic building - Labs",
  },
  {
    id: "building-9",
    name: "Building 9",
    category: "academic",
    coordinates: { latitude: 33.53878024659458, longitude: -5.108470523607122 },
    description: "Academic building",
  },
  {
    id: "building-10",
    name: "Building 10",
    category: "academic",
    coordinates: { latitude: 33.5391234702122, longitude: -5.1078043575800605 },
    description: "Academic building",
  },
  {
    id: "building-11",
    name: "Building 11",
    category: "academic",
    coordinates: {
      latitude: 33.538902141107656,
      longitude: -5.108071237368471,
    },
    entrances: [
      {
        name: "Main Entrance",
        coordinates: {
          latitude: 33.538902141107656,
          longitude: -5.108071237368471,
        },
      },
      {
        name: "Lab Entrance",
        coordinates: {
          latitude: 33.53934028469433,
          longitude: -5.108296505792885,
        },
      },
    ],
    description: "Academic building with labs",
  },
  {
    id: "building-13",
    name: "Building 13",
    nameAlt: "Sports Complex",
    category: "sports",
    coordinates: { latitude: 33.54015731008111, longitude: -5.109208954924333 },
    entrances: [
      {
        name: "Gymnasium",
        coordinates: {
          latitude: 33.54015731008111,
          longitude: -5.109208954924333,
        },
      },
      {
        name: "Swimming Pool",
        coordinates: {
          latitude: 33.53979287103555,
          longitude: -5.109321577129202,
        },
      },
    ],
    description: "Sports complex with gymnasium and swimming pool",
  },
  {
    id: "building-14",
    name: "Building 14",
    nameAlt: "Proxy",
    category: "other",
    coordinates: { latitude: 33.54051703632314, longitude: -5.107828942299002 },
    description: "Proxy building",
  },
  {
    id: "building-15",
    name: "Building 15",
    nameAlt: "Mohammed VI Library",
    category: "library",
    coordinates: { latitude: 33.53984106639948, longitude: -5.107266537566758 },
    description: "Mohammed VI Library - Main campus library",
  },
  {
    id: "building-16",
    name: "Building 16",
    nameAlt: "Mosque",
    category: "religious",
    coordinates: {
      latitude: 33.539438652766606,
      longitude: -5.107014409910583,
    },
    description: "Campus Mosque",
  },
  {
    id: "building-17",
    name: "Building 17",
    category: "academic",
    coordinates: { latitude: 33.53784910058117, longitude: -5.106585256439738 },
    description: "Academic building",
  },
  // Residential Buildings (Dorms)
  {
    id: "building-18",
    name: "Building 18",
    category: "residential",
    coordinates: {
      latitude: 33.541377118502986,
      longitude: -5.106851935412494,
    },
    description: "Student dormitory",
  },
  {
    id: "building-19",
    name: "Building 19",
    category: "residential",
    coordinates: { latitude: 33.5411744024743, longitude: -5.107097947693742 },
    description: "Student dormitory",
  },
  {
    id: "building-20",
    name: "Building 20",
    category: "residential",
    coordinates: { latitude: 33.54098097098712, longitude: -5.106399042559304 },
    description: "Student dormitory",
  },
  {
    id: "building-21",
    name: "Building 21",
    category: "residential",
    coordinates: {
      latitude: 33.54076721586155,
      longitude: -5.1067991960057935,
    },
    description: "Student dormitory",
  },
  {
    id: "building-22",
    name: "Building 22",
    category: "residential",
    coordinates: {
      latitude: 33.540709241359906,
      longitude: -5.106458679164949,
    },
    description: "Student dormitory",
  },
  {
    id: "building-23",
    name: "Building 23",
    category: "residential",
    coordinates: { latitude: 33.54050378669021, longitude: -5.106241999507063 },
    description: "Student dormitory",
  },
  {
    id: "building-24",
    name: "Building 24",
    category: "residential",
    coordinates: { latitude: 33.54065414479835, longitude: -5.105574078988083 },
    description: "Student dormitory",
  },
  {
    id: "building-26",
    name: "Building 26",
    category: "residential",
    coordinates: { latitude: 33.54065414479835, longitude: -5.105574078988083 },
    description: "Student dormitory",
  },
  {
    id: "building-27",
    name: "Building 27",
    category: "residential",
    coordinates: { latitude: 33.54120878464708, longitude: -5.104906937433689 },
    description: "Student dormitory",
  },
  {
    id: "building-30",
    name: "Building 30",
    category: "other",
    coordinates: {
      latitude: 33.539499272329174,
      longitude: -5.104203785181461,
    },
    description: "Campus building",
  },
  {
    id: "building-34",
    name: "Building 34",
    category: "residential",
    coordinates: {
      latitude: 33.54134895188273,
      longitude: -5.1055962536452695,
    },
    description: "Student dormitory",
  },
  {
    id: "building-35",
    name: "Building 35",
    category: "residential",
    coordinates: {
      latitude: 33.540777173844866,
      longitude: -5.106180375017205,
    },
    description: "Student dormitory",
  },
  {
    id: "building-36",
    name: "Building 36",
    category: "residential",
    coordinates: {
      latitude: 33.54100314016513,
      longitude: -5.1068622157072205,
    },
    entrances: [
      {
        name: "Dorm Entrance",
        coordinates: {
          latitude: 33.54100314016513,
          longitude: -5.1068622157072205,
        },
      },
      {
        name: "Laundry",
        coordinates: {
          latitude: 33.54089650805448,
          longitude: -5.107009103252147,
        },
      },
    ],
    description: "Student dormitory with laundry facilities",
  },
  {
    id: "building-37",
    name: "Building 37",
    category: "residential",
    coordinates: {
      latitude: 33.54158765473229,
      longitude: -5.1066304430157725,
    },
    description: "Student dormitory",
  },
  {
    id: "building-38a",
    name: "Building 38A",
    category: "residential",
    coordinates: { latitude: 33.5420159024625, longitude: -5.105350054259414 },
    description: "Student dormitory",
  },
  {
    id: "building-38b",
    name: "Building 38B",
    category: "residential",
    coordinates: { latitude: 33.54248370096995, longitude: -5.105086911422865 },
    description: "Student dormitory",
  },
  {
    id: "building-39",
    name: "Building 39",
    category: "residential",
    coordinates: { latitude: 33.54216443223265, longitude: -5.104434050702347 },
    description: "Student dormitory",
  },
  {
    id: "building-39a",
    name: "Building 39A",
    category: "residential",
    coordinates: {
      latitude: 33.541884030021556,
      longitude: -5.104500669141979,
    },
    description: "Student dormitory",
  },
  {
    id: "building-39c",
    name: "Building 39C",
    category: "residential",
    coordinates: {
      latitude: 33.54241151857554,
      longitude: -5.1043474467308245,
    },
    description: "Student dormitory",
  },
  {
    id: "building-41",
    name: "Building 41",
    category: "other",
    coordinates: { latitude: 33.54033883357276, longitude: -5.104805340212083 },
    description: "Campus building",
  },
  {
    id: "building-42",
    name: "Building 42",
    category: "other",
    coordinates: {
      latitude: 33.540332783206665,
      longitude: -5.104274611798445,
    },
    description: "Campus building",
  },
  {
    id: "building-43",
    name: "Building 43",
    category: "other",
    coordinates: { latitude: 33.53983987901115, longitude: -5.104134769654081 },
    description: "Campus building",
  },
  {
    id: "building-44",
    name: "Building 44",
    category: "other",
    coordinates: { latitude: 33.53991966599012, longitude: -5.104538361247643 },
    description: "Campus building",
  },
  {
    id: "building-46",
    name: "Building 46",
    category: "other",
    coordinates: { latitude: 33.53916471956281, longitude: -5.103658925735414 },
    description: "Campus building",
  },
  {
    id: "building-51",
    name: "Building 51",
    category: "residential",
    coordinates: {
      latitude: 33.541761874318674,
      longitude: -5.106092849894314,
    },
    description: "Student dormitory",
  },
  {
    id: "building-52",
    name: "Building 52",
    category: "residential",
    coordinates: {
      latitude: 33.541353032278664,
      longitude: -5.106183722152668,
    },
    description: "Student dormitory",
  },
  {
    id: "building-54",
    name: "Building 54",
    category: "residential",
    coordinates: { latitude: 33.5420191543671, longitude: -5.107419853836181 },
    description: "Student dormitory",
  },
  {
    id: "building-55",
    name: "Building 55",
    category: "residential",
    coordinates: { latitude: 33.5420579178213, longitude: -5.106623099686021 },
    description: "Student dormitory",
  },
  {
    id: "building-56",
    name: "Building 56",
    category: "residential",
    coordinates: { latitude: 33.54247676036075, longitude: -5.10700552254413 },
    description: "Student dormitory",
  },
  {
    id: "building-57",
    name: "Building 57",
    category: "residential",
    coordinates: { latitude: 33.54262667746522, longitude: -5.106345999980741 },
    description: "Student dormitory",
  },
  {
    id: "building-new6",
    name: "Building NEW6",
    category: "academic",
    coordinates: { latitude: 33.5415519513549, longitude: -5.1072999123520155 },
    description: "New academic building",
  },
  // Special Buildings
  {
    id: "nab",
    name: "NAB",
    nameAlt: "New Academic Building",
    category: "academic",
    coordinates: {
      latitude: 33.537765659307986,
      longitude: -5.108553570643225,
    },
    description: "New Academic Building",
  },
  {
    id: "health-center",
    name: "Health Center",
    category: "other",
    coordinates: {
      latitude: 33.54032129608997,
      longitude: -5.1055544982744365,
    },
    description: "Campus Health Center",
  },
  // Sports Facilities
  {
    id: "soccer-field",
    name: "Soccer Field",
    category: "sports",
    coordinates: { latitude: 33.5403947468144, longitude: -5.108635906646615 },
    description: "Main soccer field",
  },
  {
    id: "tennis-court-1",
    name: "Tennis Court 1",
    category: "sports",
    coordinates: { latitude: 33.54052191550078, longitude: -5.107702108350604 },
    description: "Tennis court",
  },
  {
    id: "tennis-court-2",
    name: "Tennis Court 2",
    category: "sports",
    coordinates: {
      latitude: 33.540255931199994,
      longitude: -5.107935695222603,
    },
    description: "Tennis court",
  },
  {
    id: "padel-court",
    name: "Padel Court",
    category: "sports",
    coordinates: { latitude: 33.54073586600716, longitude: -5.107597200047997 },
    description: "Padel tennis court",
  },
  {
    id: "football-court",
    name: "Football Court",
    category: "sports",
    coordinates: { latitude: 33.54061013254607, longitude: -5.107770126932688 },
    description: "Football court",
  },
  // Infrastructure
  {
    id: "main-gate",
    name: "Main Gate",
    category: "other",
    coordinates: {
      latitude: 33.536279444909674,
      longitude: -5.102427962766382,
    },
    description: "Main campus entrance",
  },
  {
    id: "parking-1",
    name: "Parking 1",
    category: "parking",
    coordinates: { latitude: 33.53725039863323, longitude: -5.105016587117519 },
    description: "Student parking lot",
  },
  {
    id: "parking-2",
    name: "Parking 2",
    category: "parking",
    coordinates: {
      latitude: 33.536106671687115,
      longitude: -5.103430073285877,
    },
    description: "Student parking lot",
  },
  {
    id: "parking-3",
    name: "Parking 3",
    category: "parking",
    coordinates: {
      latitude: 33.542028531656946,
      longitude: -5.105130134404948,
    },
    description: "Student parking lot",
  },
  {
    id: "professors-parking",
    name: "Professors Parking",
    category: "parking",
    coordinates: { latitude: 33.53742959567421, longitude: -5.107698986729978 },
    description: "Faculty parking lot",
  },
  {
    id: "maintenance",
    name: "Maintenance",
    category: "other",
    coordinates: {
      latitude: 33.536453542755446,
      longitude: -5.104587811973241,
    },
    description: "Maintenance facilities",
  },
];

// Categories with icons and colors
export const CATEGORIES = {
  academic: {
    id: "academic",
    label: "Academic",
    labelFr: "Académique",
    icon: "school",
    color: "#4A90D9",
  },
  administrative: {
    id: "administrative",
    label: "Administrative",
    labelFr: "Administratif",
    icon: "business",
    color: "#D4A84B",
  },
  residential: {
    id: "residential",
    label: "Residential",
    labelFr: "Résidentiel",
    icon: "home",
    color: "#10B981",
  },
  dining: {
    id: "dining",
    label: "Dining",
    labelFr: "Restauration",
    icon: "restaurant",
    color: "#F59E0B",
  },
  sports: {
    id: "sports",
    label: "Sports",
    labelFr: "Sports",
    icon: "football-outline",
    color: "#EF4444",
  },
  library: {
    id: "library",
    label: "Library",
    labelFr: "Bibliothèque",
    icon: "library",
    color: "#8B5CF6",
  },
  religious: {
    id: "religious",
    label: "Religious",
    labelFr: "Religieux",
    icon: "moon",
    color: "#06B6D4",
  },
  parking: {
    id: "parking",
    label: "Parking",
    labelFr: "Parking",
    icon: "car",
    color: "#6B7280",
  },
  other: {
    id: "other",
    label: "Other",
    labelFr: "Autre",
    icon: "location",
    color: "#1E3A5F",
  },
};

// Starting points for navigation (Building 4, 8B, 1 have route data)
export const STARTING_POINTS = [
  { id: "building-4", name: "Building 4", nameFr: "Bâtiment 4" },
  { id: "building-8b", name: "Building 8B", nameFr: "Bâtiment 8B" },
  { id: "building-1", name: "Building 1", nameFr: "Bâtiment 1" },
];

// Campus center coordinates for map
export const CAMPUS_CENTER = {
  latitude: 33.5395,
  longitude: -5.1065,
};

// Campus bounds for zoom limits
export const CAMPUS_BOUNDS = {
  north: 33.544,
  south: 33.5355,
  east: -5.102,
  west: -5.11,
};

// Ifrane city bounds (max zoom out)
export const IFRANE_BOUNDS = {
  north: 33.56,
  south: 33.52,
  east: -5.08,
  west: -5.13,
};

export default LOCATIONS;
