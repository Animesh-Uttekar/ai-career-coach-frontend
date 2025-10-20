import { AuthProvider } from "./components/auth/AuthProvider";
import { AppRouter } from "./components/layouts/AppRouter";
import { SimpleFeedbackTab } from "./components/common/feedback/SimpleFeedbackTab";

function AppContent() {
  return (
    <>
      <AppRouter />
      <SimpleFeedbackTab />
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
