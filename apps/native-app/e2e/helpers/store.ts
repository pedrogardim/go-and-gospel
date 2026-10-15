export const VOLUNTEER_ID = "8b68790d-4328-4022-8725-48fd242dab07";
export const ORG_ID = "bfbb7576-7074-4f1d-a619-7d636daca2a9";

export const SKILLS = [
  { id: 1, skill_name: "Evangelismo", icon: "bullhorn", color: "rose", category: "mission-spiritual" },
  { id: 2, skill_name: "Ensino", icon: "school", color: "fuchsia", category: "children-family" },
  { id: 3, skill_name: "Música", icon: "music", color: "teal", category: "arts-media" },
  { id: 4, skill_name: "Tecnologia", icon: "laptop", color: "rose", category: "business-science" },
];

export const AREAS = [
  { id: 1, area_name: "Igreja", icon: "church", color: "blue", category: "mission-spiritual" },
];

type Row = Record<string, unknown>;

const now = () => new Date().toISOString();

const defaultVolunteer = () => ({
  user_id: VOLUNTEER_ID,
  full_name: "Maria Silva",
  bio: "Volunteer bio",
  city: "São Paulo",
  state: "SP",
  is_verified: false,
  photo_url: null,
  created_at: now(),
  updated_at: now(),
});

const defaultOrganization = () => ({
  user_id: ORG_ID,
  org_name: "Igreja Esperança",
  description: "Local church",
  location_address: "São Paulo, Brazil",
  is_verified: true,
  photo_url: null,
});

export const createE2EStore = () => {
  const profilesVolunteers: Row[] = [defaultVolunteer()];
  const profilesOrganizations: Row[] = [defaultOrganization()];
  const skillMappings: Row[] = [{ user_id: VOLUNTEER_ID, skill_id: 1 }];
  const areaMappings: Row[] = [{ user_id: ORG_ID, area_id: 1 }];
  const opportunities: Row[] = [];
  const applications: Row[] = [];
  const messages: Row[] = [];
  const reviews: Row[] = [];
  const notifications: Row[] = [];
  const favorites: Row[] = [];
  const users: Row[] = [
    { id: VOLUNTEER_ID, user_type: "volunteer" },
    { id: ORG_ID, user_type: "organization" },
  ];

  const seedOpportunity = (partial: Row = {}) => {
    const opportunity = {
      id: (partial.id as string) || crypto.randomUUID(),
      org_user_id: ORG_ID,
      title: "Community Lunch",
      description: "Help serve a meal nearby.",
      location_address: "São Paulo, Brazil",
      country: "BR",
      lat: -23.5505,
      long: -46.6333,
      requirements: [1],
      active: true,
      approved: true,
      period: "morning",
      start_date: now(),
      created_at: now(),
      ...partial,
    };
    opportunities.push(opportunity);
    return opportunity;
  };

  const seedApplication = ({
    status = "pending",
    opportunityId,
    userId = VOLUNTEER_ID,
    id,
  }: {
    status?: string;
    opportunityId?: string;
    userId?: string;
    id?: string;
  } = {}) => {
    const opportunity = opportunityId
      ? opportunities.find((row) => row.id === opportunityId)
      : opportunities[0] || seedOpportunity();
    const application = {
      id: id || crypto.randomUUID(),
      opportunity_id: opportunity.id,
      user_id: userId,
      status,
      application_message: "I can help",
      applied_at: now(),
      updated_at: now(),
    };
    applications.push(application);
    return application;
  };

  const seedNotification = (partial: Row = {}) => {
    const notification = {
      id: crypto.randomUUID(),
      user_id: VOLUNTEER_ID,
      type: "application_received",
      read_at: null,
      application_id: applications[0]?.id || null,
      opportunity_id: opportunities[0]?.id || null,
      created_at: now(),
      ...partial,
    };
    notifications.push(notification);
    return notification;
  };

  const seedReview = (partial: Row = {}) => {
    const application = applications[0];
    const review = {
      id: crypto.randomUUID(),
      application_id: application?.id,
      reviewer_id: VOLUNTEER_ID,
      reviewee_id: ORG_ID,
      rating: 5,
      comment: "Great mission",
      created_at: now(),
      updated_at: now(),
      ...partial,
    };
    reviews.push(review);
    return review;
  };

  const seedMessage = (partial: Row = {}) => {
    const application = applications[0];
    const message = {
      id: crypto.randomUUID(),
      application_id: application?.id,
      sender_id: VOLUNTEER_ID,
      receiver_id: ORG_ID,
      content: "Hello from E2E",
      sent_at: now(),
      read_at: null,
      ...partial,
    };
    messages.push(message);
    return message;
  };

  return {
    profilesVolunteers,
    profilesOrganizations,
    skillMappings,
    areaMappings,
    opportunities,
    applications,
    messages,
    reviews,
    notifications,
    favorites,
    users,
    seedOpportunity,
    seedApplication,
    seedNotification,
    seedReview,
    seedMessage,
  };
};

export type E2EStore = ReturnType<typeof createE2EStore>;
