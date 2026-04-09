

export const USERS = {
  "695e3ea6c5e986fcd7a9731b": { 
    id: '695e3ea6c5e986fcd7a9731b', 
    name: 'Alex Johnson', 
    initials: 'AJ', 
    color: 'bg-blue-600',
    avatarUrl: 'https://picsum.photos/seed/alex/32/32'
  },
  "695cbc6774b9fb66ee896840": { 
    id: '695cbc6774b9fb66ee896840', 
    name: 'Sarah Miller', 
    initials: 'SM', 
    color: 'bg-purple-800' 
  },
  "system": { 
    id: 'sys', 
    name: 'System', 
    initials: 'S', 
    color: 'bg-red-800' 
  },
};

export const MOCK_TASK = {
  _id: "69802690bbf7b668194050f1",
  mission: "697af5c8c2bdf57b37a8d7ad",
  project: "65cfa12e8a1f9b0012ab3456",
  taskName: "Repair beam crack",
  taskID: "HYD-0001",
  assignedID: "695e3ea6c5e986fcd7a9731b",
  assignedBy: "695e3ea6c5e986fcd7a9731b",
  location: "",
  attachments: [],
  description: "Structural inspection identified a hairline crack on the primary load-bearing beam. Requires immediate sealing and reinforcement.",
  status: "New",
  priority: "normal",
  statusUpdatedBy: "",
  startedAt: "",
  endedAt: "",
  workProgress: 15,
  totalHours: 12,
  spentHours: 2,
  createdBy: "695cbc6774b9fb66ee896840",
  updatedBy: "",
  comments: [],
  assignedTo: [
    "695e3ea6c5e986fcd7a9731b"
  ],
  createdAt: new Date("2026-02-02T04:22:40.523Z"),
  updatedAt: new Date("2026-02-02T04:22:40.524Z"),
  startDate: new Date("2026-02-01T18:30:00.000Z"),
  endDate: new Date("2026-02-01T18:30:00.000Z"),
  companyID: "695cb717677a3bbacbf64efd"
};

export const MOCK_ACTIVITY= [
  {
    id: 'a1',
    user: USERS["695cbc6774b9fb66ee896840"],
    timestamp: 'Feb 02, 2026 04:22 AM',
    type: 'creation',
    content: 'created this task for mission 697af5c8...',
  },
  {
    id: 'a2',
    user: USERS["695e3ea6c5e986fcd7a9731b"],
    timestamp: 'Feb 02, 2026 09:15 AM',
    type: 'update',
    content: 'Updated task progress to 15%',
  }
];
