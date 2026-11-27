export type Role = 'student' | 'organizer' | 'admin'
export type Theme = 'light' | 'dark' | 'system'

export interface Prefs { email: boolean; events: boolean; opportunities: boolean; announcements: boolean }
export interface User {
  id: string; name: string; email: string; role: Role
  department: string; year: string; bio: string
  skills: string[]; interests: string[]; prefs: Prefs
  suspended?: boolean
}
export type EventCategory = 'Workshop' | 'Seminar' | 'Cultural' | 'Sports' | 'Tech' | 'Career'
export interface CampusEvent {
  id: string; title: string; category: EventCategory; date: string; time: string
  venue: string; capacity: number; description: string
  organizerId: string; organizerName: string; status: 'published' | 'pending'
}
export interface Registration { userId: string; eventId: string; status: 'confirmed' | 'waitlist'; at: string }
export interface Club { id: string; name: string; category: string; description: string; meets: string }
export interface ClubApplication { userId: string; clubId: string; reason: string; status: 'pending' | 'approved' | 'rejected'; at: string }
export type OppType = 'Internship' | 'Hackathon' | 'Competition' | 'Workshop' | 'Scholarship'
export interface Opportunity { id: string; title: string; org: string; type: OppType; mode: string; deadline: string; summary: string; tags: string[]; postedBy: string }
export interface Project { id: string; title: string; ownerId: string; ownerName: string; description: string; skills: string[]; spots: number; stage: string }
export type PassportKind = 'Workshop' | 'Hackathon' | 'Competition' | 'Volunteering' | 'Certificate'
export interface PassportEntry { id: string; userId: string; kind: PassportKind; title: string; org: string; date: string; note?: string; status: 'pending' | 'verified' | 'rejected' }
export type RequestStatus = 'Submitted' | 'In review' | 'In progress' | 'Resolved' | 'Cancelled'
export interface SupportRequest { id: string; userId: string; category: string; subject: string; description: string; location: string; priority: 'Normal' | 'Urgent'; status: RequestStatus; at: string }
export interface Announcement { id: string; title: string; body: string; audience: string; at: string }
export interface Notice { id: string; userId: string; title: string; body: string; at: string }
