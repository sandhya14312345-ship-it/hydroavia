
import React from 'react';
import {
  Home,
  LayoutGrid,
  Plus,
  FolderPlus,
  UserPlus,
  Globe,
  Building2,
  Package,
  Target,
  ClipboardCheck,
  CheckSquare,
  Map as MapIcon,
  BarChart3,
  Bell,
  Settings
} from 'lucide-react';

export const SIDEBAR_PRIMARY_NAV = [
  { id: 'home', label: 'Home', icon: <Home size={18} />, active: true },
  { id: 'projects', label: 'My projects', icon: <LayoutGrid size={18} /> },
];

export const FOLDER_NAV = [
  { id: 'all', label: 'View all', icon: null, count: 48 },
  { id: 'recent', label: 'Recent', icon: null, count: 6 },
  { id: 'favorites', label: 'Favorites', icon: null, count: 4 },
  { id: 'shared', label: 'Shared', icon: null, count: 22 },
  { id: 'archived', label: 'Archived', icon: null, count: 14 },
];

export const QUICK_ACTIONS = [
  { id: 'doc', label: 'New document', icon: <Plus size={20} /> },
  { id: 'proj', label: 'New project', icon: <FolderPlus size={20} /> },
  { id: 'team', label: 'New team', icon: <UserPlus size={20} /> },
  { id: 'org', label: 'New organization', icon: <Globe size={20} /> },
];

export const FOLDERS = [
  {
    id: '1',
    title: '3D renders',
    itemCount: 18,
    size: '92 MB',
    thumbnail: 'http://localhost:3000/mine.jpeg',
    avatars: ['https://i.pravatar.cc/150?u=1', 'https://i.pravatar.cc/150?u=2', 'https://i.pravatar.cc/150?u=3']
  },
  {
    id: '2',
    title: 'Team photos',
    itemCount: 32,
    size: '188 MB',
    thumbnail: 'http://localhost:3000/Construction.jpeg',
    avatars: ['https://i.pravatar.cc/150?u=4', 'https://i.pravatar.cc/150?u=5', 'https://i.pravatar.cc/150?u=6']
  },
  {
    id: '3',
    title: 'UI presentations',
    itemCount: 6,
    size: '286 MB',
    thumbnail: 'http://localhost:3000/forest.png',
    avatars: ['https://i.pravatar.cc/150?u=7', 'https://i.pravatar.cc/150?u=8']
  },
  {
    id: '4',
    title: 'Dark mode ideas',
    itemCount: 42,
    size: '126 MB',
    thumbnail: 'http://localhost:3000/tower.png',
    avatars: ['https://i.pravatar.cc/150?u=9', 'https://i.pravatar.cc/150?u=10']
  },
  {
    id: '5',
    title: 'Company retreat',
    itemCount: 246,
    size: '1.28 GB',
    thumbnail: 'http://localhost:3000/plant.jpeg',
    avatars: ['https://i.pravatar.cc/150?u=11', 'https://i.pravatar.cc/150?u=12', 'https://i.pravatar.cc/150?u=13']
  },
  {
    id: '6',
    title: 'Dashboard 3.0 inspo',
    itemCount: 22,
    size: '96 MB',
    thumbnail: 'http://localhost:3000/powerline.jpg',
    avatars: ['https://i.pravatar.cc/150?u=14', 'https://i.pravatar.cc/150?u=15']
  }
];


export const menuItems = [
  { name: 'Buildings', icon: Building2, link: "home" },
  { name: 'Assets', icon: Package, link: "dashboard" },
  { name: 'Missions', icon: Target ,link:"dashboard"},
  { name: 'Inspections', icon: ClipboardCheck, link: "dashboard" },
  { name: 'Tasks', icon: CheckSquare ,link: "task" },
  { name: 'Map', icon: MapIcon,link: "map"  },
  { name: 'Reports', icon: BarChart3 ,link: "dashboard" },
  { name: 'Alerts', icon: Bell ,link: "dashboard" },
  { name: 'Settings', icon: Settings,link: "settings/users"  },
];