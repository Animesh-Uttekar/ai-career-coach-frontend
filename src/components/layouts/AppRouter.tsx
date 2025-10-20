import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ROUTES } from "@/config/routes";

import { OnboardingScreen } from "@/components/screens/OnboardingScreen";
import { ChatScreen } from "@/components/screens/chat/ChatScreen";
import CareerAssessmentScreen from "@/components/screens/assessment/CareerAssessmentScreen";
import { HumeVoiceInterface } from "@/components/voice/HumeVoiceInterface";
import { Navigation } from "@/components/navigation/Navigation";
import { HomeScreen } from "@/components/screens/home/HomeScreen";
import { ResumeScreen } from "@/components/screens/ResumeScreen";
import { JobsScreen } from "@/components/screens/JobsScreen";

import { LoginScreen } from "@/components/screens/auth/LoginScreen";
import { SignupScreen } from "@/components/screens/auth/SignupScreen";
import { Dashboard } from "@/components/screens/DashboardScreen";
import {
  ProtectedRoute,
  AuthenticatedRoute,
  GuestRoute,
} from "../auth/ProtectedRoute";

const RIASECAssessment = () => (
  <div className="p-8 text-center">RIASEC Assessment - Coming Soon</div>
);
const CareerResults = () => (
  <div className="p-8 text-center">Career Results - Coming Soon</div>
);
const UserProfile = () => (
  <div className="p-8 text-center">User Profile - Coming Soon</div>
);
const SessionHistory = () => (
  <div className="p-8 text-center">Session History - Coming Soon</div>
);
const Settings = () => (
  <div className="p-8 text-center">Settings - Coming Soon</div>
);
const About = () => (
  <div className="p-8 text-center">About Casey - Coming Soon</div>
);
const Help = () => (
  <div className="p-8 text-center">Help & Support - Coming Soon</div>
);
const NotFound = () => (
  <div className="p-8 text-center">404 - Page Not Found</div>
);

export const AppRouter = () => {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-white">
        <Navigation />

        <main className="min-h-screen">
          <Routes>
            {}
            <Route path={ROUTES.HOME} element={<HomeScreen />} />

            {}
            <Route
              path="/auth/login"
              element={
                <GuestRoute>
                  <LoginScreen />
                </GuestRoute>
              }
            />
            <Route path="/auth/signup" element={<SignupScreen />} />

            {}
            <Route
              path="/dashboard"
              element={
                <AuthenticatedRoute>
                  <Dashboard />
                </AuthenticatedRoute>
              }
            />

            <Route
              path={ROUTES.ONBOARDING}
              element={
                <AuthenticatedRoute>
                  <OnboardingScreen
                    onNext={() => (window.location.href = "/dashboard")}
                  />
                </AuthenticatedRoute>
              }
            />

            <Route
              path={ROUTES.CHAT}
              element={
                <AuthenticatedRoute>
                  <ChatScreen />
                </AuthenticatedRoute>
              }
            />

            <Route
              path={ROUTES.VOICE}
              element={
                <AuthenticatedRoute>
                  <HumeVoiceInterface />
                </AuthenticatedRoute>
              }
            />

            <Route
              path={ROUTES.ASSESSMENT}
              element={
                <AuthenticatedRoute>
                  <CareerAssessmentScreen />
                </AuthenticatedRoute>
              }
            />

            <Route
              path="/assessment/riasec"
              element={
                <AuthenticatedRoute>
                  <RIASECAssessment />
                </AuthenticatedRoute>
              }
            />

            <Route
              path={ROUTES.RESULTS}
              element={
                <AuthenticatedRoute>
                  <CareerResults />
                </AuthenticatedRoute>
              }
            />

            <Route
              path={ROUTES.PROFILE}
              element={
                <AuthenticatedRoute>
                  <UserProfile />
                </AuthenticatedRoute>
              }
            />

            <Route
              path={ROUTES.SESSIONS}
              element={
                <AuthenticatedRoute>
                  <SessionHistory />
                </AuthenticatedRoute>
              }
            />

            <Route
              path={ROUTES.RESUME}
              element={
                <AuthenticatedRoute>
                  <ResumeScreen />
                </AuthenticatedRoute>
              }
            />

            <Route path={ROUTES.JOBS} element={<JobsScreen />} />

            <Route
              path={ROUTES.SETTINGS}
              element={
                <AuthenticatedRoute>
                  <Settings />
                </AuthenticatedRoute>
              }
            />

            <Route path={ROUTES.ABOUT} element={<About />} />
            <Route path={ROUTES.HELP} element={<Help />} />

            {}
            <Route
              path="/"
              element={
                <ProtectedRoute requireAuth={false}>
                  <Navigate to={ROUTES.HOME} replace />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
};
