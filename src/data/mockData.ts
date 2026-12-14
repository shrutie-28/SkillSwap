import { User, SkillOffer, Category, SkillLevel } from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: 'user_1',
    name: 'Sarah Chen',
    email: 'sarah.chen@campus.edu',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    role: 'Frontend & UI Specialist',
    bio: 'Computer Science senior with 2 years of design system and React experience.',
    balance: 10,
  },
  {
    id: 'user_2',
    name: 'Alex Rivera',
    email: 'alex.rivera@campus.edu',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    role: 'Data Scientist & Python Dev',
    bio: 'ML enthusiast who loves breaking down Pandas, PyTorch, and clean Python code.',
    balance: 10,
  },
  {
    id: 'user_3',
    name: 'Priya Patel',
    email: 'priya.patel@campus.edu',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    role: 'Algorithms & System Architect',
    bio: 'Passionate about Data Structures, Leetcode patterns, and microservices.',
    balance: 10,
  },
  {
    id: 'user_4',
    name: 'Marcus Vance',
    email: 'marcus.vance@campus.edu',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    role: 'Audio Producer & Guitarist',
    bio: 'Acoustic/Electric guitarist and Logic Pro user. Teaching music theory intuitively.',
    balance: 10,
  },
];

// Helper to generate slots relative to an anchor date
export function generateInitialOffers(): SkillOffer[] {
  const now = new Date();
  const makeDate = (hoursFromNow: number) => {
    const d = new Date(now.getTime() + hoursFromNow * 3600 * 1000);
    // Round minutes to 00 or 30
    const m = d.getMinutes();
    if (m < 30) {
      d.setMinutes(30, 0, 0);
    } else {
      d.setHours(d.getHours() + 1);
      d.setMinutes(0, 0, 0);
    }
    return d;
  };

  const makeSlot = (slotId: string, hoursOffset: number, durationMinutes: 30 | 60, isBooked = false, bookedBy?: string, bookingId?: string) => {
    const start = makeDate(hoursOffset);
    const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
    return {
      id: slotId,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      isBooked,
      bookedBy,
      bookingId,
    };
  };

  return [
    {
      id: 'offer_1',
      title: 'React & Tailwind: Building Modern Responsive UIs',
      description: 'Hands-on live coding to build clean, accessible components and master flexbox/grid layouts with Tailwind CSS.',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      mentorId: 'user_1',
      mentorName: 'Sarah Chen',
      mentorAvatar: INITIAL_USERS[0].avatar,
      averageRating: 4.8,
      totalRatings: 12,
      ratingsSum: 57.6,
      createdAt: new Date(now.getTime() - 86400000 * 5).toISOString(),
      timeSlots: [
        makeSlot('slot_1_1', 1.2, 60),  // ~1.2 hours from now (great for testing < 2 hr cancel)
        makeSlot('slot_1_2', 5, 60),    // ~5 hours from now (great for testing >= 2 hr cancel)
        makeSlot('slot_1_3', 24, 60),   // tomorrow
        makeSlot('slot_1_4', 48, 60),   // in 2 days
      ]
    },
    {
      id: 'offer_2',
      title: 'Python for Data Analysis & Pandas Jumpstart',
      description: 'Learn data wrangling, cleaning missing values, DataFrame filtering, and creating quick exploratory visualizations.',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      mentorId: 'user_2',
      mentorName: 'Alex Rivera',
      mentorAvatar: INITIAL_USERS[1].avatar,
      averageRating: 4.9,
      totalRatings: 18,
      ratingsSum: 88.2,
      createdAt: new Date(now.getTime() - 86400000 * 6).toISOString(),
      timeSlots: [
        makeSlot('slot_2_1', 3, 60),
        makeSlot('slot_2_2', 26, 60),
        makeSlot('slot_2_3', 50, 60),
      ]
    },
    {
      id: 'offer_3',
      title: 'Figma to Code: Auto-Layout & Design Systems',
      description: 'Master Figma components, nested auto-layouts, tokens, and prepare production-ready mockups developers love.',
      category: 'Design',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      mentorId: 'user_1',
      mentorName: 'Sarah Chen',
      mentorAvatar: INITIAL_USERS[0].avatar,
      averageRating: 4.7,
      totalRatings: 9,
      ratingsSum: 42.3,
      createdAt: new Date(now.getTime() - 86400000 * 4).toISOString(),
      timeSlots: [
        makeSlot('slot_3_1', 6, 30),
        makeSlot('slot_3_2', 30, 30),
      ]
    },
    {
      id: 'offer_4',
      title: 'Technical Interview Prep: Tree & Graph Traversals',
      description: 'Demystifying BFS, DFS, Dijkstra, and cycle detection. Practical patterns for coding rounds at top tech firms.',
      category: 'Academic',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      mentorId: 'user_3',
      mentorName: 'Priya Patel',
      mentorAvatar: INITIAL_USERS[2].avatar,
      averageRating: 5.0,
      totalRatings: 22,
      ratingsSum: 110,
      createdAt: new Date(now.getTime() - 86400000 * 7).toISOString(),
      timeSlots: [
        makeSlot('slot_4_1', 4, 60),
        makeSlot('slot_4_2', 28, 60),
        makeSlot('slot_4_3', 72, 60),
      ]
    },
    {
      id: 'offer_5',
      title: 'Acoustic Guitar Basics: Chords & Strumming Patterns',
      description: 'From finger placement and smooth chord transitions to rhythm counting. Play your first 3 songs in one hour.',
      category: 'Music',
      level: 'Beginner',
      duration: 60,
      creditCost: 2,
      mentorId: 'user_4',
      mentorName: 'Marcus Vance',
      mentorAvatar: INITIAL_USERS[3].avatar,
      averageRating: 4.6,
      totalRatings: 8,
      ratingsSum: 36.8,
      createdAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
      timeSlots: [
        makeSlot('slot_5_1', 8, 60),
        makeSlot('slot_5_2', 32, 60),
        makeSlot('slot_5_3', 56, 60),
      ]
    },
    {
      id: 'offer_6',
      title: 'Conversational Spanish: Natural Pronunciation & Slang',
      description: 'Speak with confidence! Practical everyday conversations, common idioms, and overcoming hesitation.',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      mentorId: 'user_2',
      mentorName: 'Alex Rivera',
      mentorAvatar: INITIAL_USERS[1].avatar,
      averageRating: 4.8,
      totalRatings: 15,
      ratingsSum: 72,
      createdAt: new Date(now.getTime() - 86400000 * 8).toISOString(),
      timeSlots: [
        makeSlot('slot_6_1', 2, 30),
        makeSlot('slot_6_2', 25, 30),
        makeSlot('slot_6_3', 49, 30),
      ]
    },
    {
      id: 'offer_7',
      title: 'SQL & Database Indexing Optimization',
      description: 'Understand EXPLAIN ANALYZE, B-Trees, compound indexes, and eliminating costly N+1 query bottlenecks.',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      creditCost: 4,
      mentorId: 'user_3',
      mentorName: 'Priya Patel',
      mentorAvatar: INITIAL_USERS[2].avatar,
      averageRating: 4.9,
      totalRatings: 14,
      ratingsSum: 68.6,
      createdAt: new Date(now.getTime() - 86400000 * 9).toISOString(),
      timeSlots: [
        makeSlot('slot_7_1', 7, 60),
        makeSlot('slot_7_2', 31, 60),
      ]
    },
    {
      id: 'offer_8',
      title: 'Music Production & Mixing in Logic Pro / Ableton',
      description: 'EQ carving, sidechain compression, vocal layering, and mastering essentials for your bedroom tracks.',
      category: 'Music',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      mentorId: 'user_4',
      mentorName: 'Marcus Vance',
      mentorAvatar: INITIAL_USERS[3].avatar,
      averageRating: 4.7,
      totalRatings: 11,
      ratingsSum: 51.7,
      createdAt: new Date(now.getTime() - 86400000 * 2).toISOString(),
      timeSlots: [
        makeSlot('slot_8_1', 12, 60),
        makeSlot('slot_8_2', 36, 60),
      ]
    },
    {
      id: 'offer_9',
      title: 'Growth Marketing & SEO for Campus Startups',
      description: 'Keyword research, high-converting landing page copywriting, and cold outreach funnels that get replies.',
      category: 'Marketing',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      mentorId: 'user_1',
      mentorName: 'Sarah Chen',
      mentorAvatar: INITIAL_USERS[0].avatar,
      averageRating: 4.5,
      totalRatings: 6,
      ratingsSum: 27,
      createdAt: new Date(now.getTime() - 86400000 * 1).toISOString(),
      timeSlots: [
        makeSlot('slot_9_1', 10, 30),
        makeSlot('slot_9_2', 34, 30),
      ]
    },
    {
      id: 'offer_10',
      title: 'Linear Algebra & Calculus for Machine Learning',
      description: 'Intuitive visual explanations of eigenvectors, matrix transformations, gradients, and backpropagation math.',
      category: 'Academic',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      mentorId: 'user_2',
      mentorName: 'Alex Rivera',
      mentorAvatar: INITIAL_USERS[1].avatar,
      averageRating: 4.9,
      totalRatings: 20,
      ratingsSum: 98,
      createdAt: new Date(now.getTime() - 86400000 * 10).toISOString(),
      timeSlots: [
        makeSlot('slot_10_1', 15, 60),
        makeSlot('slot_10_2', 39, 60),
      ]
    },
    {
      id: 'offer_11',
      title: '3D Modeling & Animation in Blender 4.0',
      description: 'Master mesh modeling, modifiers, PBR texturing, and rendering photorealistic scenes using Cycles.',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      mentorId: 'user_4',
      mentorName: 'Marcus Vance',
      mentorAvatar: INITIAL_USERS[3].avatar,
      averageRating: 4.6,
      totalRatings: 7,
      ratingsSum: 32.2,
      createdAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
      timeSlots: [
        makeSlot('slot_11_1', 18, 60),
        makeSlot('slot_11_2', 42, 60),
      ]
    },
    {
      id: 'offer_12',
      title: 'Distributed Systems & Docker Containerization',
      description: 'Multi-stage Dockerfiles, compose networks, volume persistence, and microservice communication patterns.',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      mentorId: 'user_3',
      mentorName: 'Priya Patel',
      mentorAvatar: INITIAL_USERS[2].avatar,
      averageRating: 5.0,
      totalRatings: 16,
      ratingsSum: 80,
      createdAt: new Date(now.getTime() - 86400000 * 11).toISOString(),
      // One offer explicitly seeded with all booked slots to showcase "Fully Booked" behavior
      timeSlots: [
        makeSlot('slot_12_1', 20, 60, true, 'user_4', 'BK-SEED-01'),
        makeSlot('slot_12_2', 44, 60, true, 'user_2', 'BK-SEED-02'),
      ]
    },
    {
      id: 'offer_13',
      title: 'Brand Identity & Visual Storytelling',
      description: 'Color theory, typography pairings, and creating moodboards that communicate emotion effectively.',
      category: 'Design',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      mentorId: 'user_1',
      mentorName: 'Sarah Chen',
      mentorAvatar: INITIAL_USERS[0].avatar,
      averageRating: 4.8,
      totalRatings: 10,
      ratingsSum: 48,
      createdAt: new Date(now.getTime() - 86400000 * 2).toISOString(),
      timeSlots: [
        makeSlot('slot_13_1', 9, 30),
        makeSlot('slot_13_2', 33, 30),
      ]
    }
  ];
}
