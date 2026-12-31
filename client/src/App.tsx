import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { RequireAuth } from "./components/RequireAuth";
import { BuyPage } from "./pages/Buy";
import { CountdownsPage } from "./pages/Countdowns";
import { DashboardPage } from "./pages/Dashboard";
import { GamesPage } from "./pages/Games";
import { LoginPage } from "./pages/Login";
import { MediaPage } from "./pages/Media";
import { PomodoroPage } from "./pages/Pomodoro";
import { ProjectsPage } from "./pages/Projects";
import { AccessPage } from "./pages/Access";
import { TasksPage } from "./pages/Tasks";
import { TravelPage } from "./pages/Travel";
import { TravelDetailLayout } from "./pages/TravelDetail";
import { TravelChecklistPage } from "./pages/TravelDetail/Checklist";
import { TravelExpensesPage } from "./pages/TravelDetail/Expenses";
import { TravelItineraryPage } from "./pages/TravelDetail/Itinerary";
import { TravelNotesPage } from "./pages/TravelDetail/Notes";
import { TravelOverviewPage } from "./pages/TravelDetail/Overview";
import { TravelEditPage } from "./pages/TravelEdit";
import { TravelNewPage } from "./pages/TravelNew";
import { TravelPackingPage } from "./pages/TravelPacking";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <RequireAuth>
              <AppShell />
            </RequireAuth>
          }
        >
          <Route path="/" element={<DashboardPage />} />
          <Route path="/games" element={<GamesPage />} />
          <Route path="/media" element={<MediaPage />} />
          <Route path="/travel" element={<TravelPage />} />
          <Route path="/travel/new" element={<TravelNewPage />} />
          <Route path="/travel/packing" element={<TravelPackingPage />} />
          <Route path="/travel/:id/edit" element={<TravelEditPage />} />
          <Route path="/travel/:id" element={<TravelDetailLayout />}>
            <Route index element={<TravelOverviewPage />} />
            <Route path="itinerary" element={<TravelItineraryPage />} />
            <Route path="checklist" element={<TravelChecklistPage />} />
            <Route path="expenses" element={<TravelExpensesPage />} />
            <Route path="notes" element={<TravelNotesPage />} />
          </Route>
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/buy" element={<BuyPage />} />
          <Route path="/pomodoro" element={<PomodoroPage />} />
          <Route path="/countdowns" element={<CountdownsPage />} />
          <Route path="/acessos" element={<AccessPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
