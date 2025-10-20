
export interface RouteConfig {
  path: string;
  name: string;
  component: string;
  title: string;
  description?: string;
  requiresAuth?: boolean;
  showInNav?: boolean;
}

export const routes: Record<string, RouteConfig> = {
  home: {
    path: "/",
    name: "home",
    component: "AppRouter",
    title: "AI Career Coach",
    description:
      "AI-powered career coaching with RIASEC personality assessment",
    showInNav: false,
  },

  onboarding: {
    path: "/onboarding",
    name: "onboarding",
    component: "OnboardingScreen",
    title: "Get Started",
    description: "Welcome to your AI Career Coach",
    showInNav: false,
  },

  chat: {
    path: "/chat",
    name: "chat",
    component: "MainInterface",
    title: "Career Coaching Chat",
    description: "Interactive career coaching conversation",
    showInNav: true,
  },

  voice: {
    path: "/voice",
    name: "voice",
    component: "HumeVoiceInterface",
    title: "Voice Interface",
    description: "Voice-powered career coaching experience",
    showInNav: true,
  },

  assessment: {
    path: "/assessment",
    name: "assessment",
    component: "RIASECAssessment",
    title: "RIASEC Assessment",
    description: "Personality-based career assessment",
    showInNav: true,
  },

  results: {
    path: "/results",
    name: "results",
    component: "CareerResults",
    title: "Career Recommendations",
    description: "Personalized career path suggestions",
    requiresAuth: false,
    showInNav: true,
  },

  profile: {
    path: "/profile",
    name: "profile",
    component: "UserProfile",
    title: "My Profile",
    description: "User profile and coaching history",
    requiresAuth: true,
    showInNav: true,
  },

  sessions: {
    path: "/sessions",
    name: "sessions",
    component: "SessionHistory",
    title: "Session History",
    description: "Past coaching sessions and insights",
    requiresAuth: true,
    showInNav: true,
  },

  resume: {
    path: "/resume",
    name: "resume",
    component: "ResumeScreen",
    title: "Resume Parser",
    description: "AI-powered resume parsing and analysis",
    requiresAuth: true,
    showInNav: true,
  },

  jobs: {
    path: "/jobs",
    name: "jobs",
    component: "JobsScreen",
    title: "Job Search",
    description: "Find relevant job opportunities with AI-powered matching",
    requiresAuth: false,
    showInNav: true,
  },

  settings: {
    path: "/settings",
    name: "settings",
    component: "Settings",
    title: "Settings",
    description: "Application preferences and configuration",
    showInNav: true,
  },

  about: {
    path: "/about",
    name: "about",
    component: "About",
    title: "About AI Career Coach",
    description: "Learn more about AI Career Coach",
    showInNav: true,
  },

  help: {
    path: "/help",
    name: "help",
    component: "Help",
    title: "Help & Support",
    description: "Get help using AI Career Coach",
    showInNav: true,
  },

  notFound: {
    path: "/404",
    name: "notFound",
    component: "NotFound",
    title: "Page Not Found",
    description: "The requested page could not be found",
    showInNav: false,
  },
};

export const navigationRoutes = Object.values(routes).filter(
  (route) => route.showInNav
);

export const protectedRoutes = Object.values(routes).filter(
  (route) => route.requiresAuth
);

export const publicRoutes = Object.values(routes).filter(
  (route) => !route.requiresAuth
);

export const routeHelpers = {
  getRoute: (name: string): RouteConfig | undefined => {
    return routes[name];
  },

  getPath: (name: string): string => {
    return routes[name]?.path || "/";
  },

  requiresAuth: (name: string): boolean => {
    return routes[name]?.requiresAuth || false;
  },

  getAllRoutes: (): RouteConfig[] => {
    return Object.values(routes);
  },

  getRoutesByComponent: (componentName: string): RouteConfig[] => {
    return Object.values(routes).filter(
      (route) => route.component === componentName
    );
  },
};

export const ROUTES = {
  HOME: routes.home.path,
  ONBOARDING: routes.onboarding.path,
  CHAT: routes.chat.path,
  VOICE: routes.voice.path,
  ASSESSMENT: routes.assessment.path,
  RESULTS: routes.results.path,
  PROFILE: routes.profile.path,
  SESSIONS: routes.sessions.path,
  RESUME: routes.resume.path,
  JOBS: routes.jobs.path,
  SETTINGS: routes.settings.path,
  ABOUT: routes.about.path,
  HELP: routes.help.path,
  NOT_FOUND: routes.notFound.path,
} as const;

export default routes;
