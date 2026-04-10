import { createBrowserRouter } from "react-router";
import Root from "./Root";
import ManageOnlineTest from "./pages/manage-online-test/ManageOnlineTest";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import { RequireAuth } from "@/app/auth/RequireAuth";
import CandidatesList from "./pages/manage-online-test/candidates/CandidatesList";
import CandidateResult from "./pages/manage-online-test/candidates/CandidateResult";
import CandidateLogin from "./pages/online-test/CandidateLogin";
import CandidateDashboard from "./pages/online-test/CandidateDashboard";
import CandidateExam from "./pages/online-test/CandidateExam";
import CandidateCompleted from "./pages/online-test/CandidateCompleted";
import { RequireCandidateAuth } from "@/app/candidate/auth/RequireCandidateAuth";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      // App boots to employer login.
      { index: true, Component: Login },
      { path: "candidate", Component: CandidateLogin },
      {
        path: "candidate/dashboard",
        Component: () => (
          <RequireCandidateAuth>
            <CandidateDashboard />
          </RequireCandidateAuth>
        ),
      },
      {
        path: "candidate/exams/:examId",
        Component: () => (
          <RequireCandidateAuth>
            <CandidateExam />
          </RequireCandidateAuth>
        ),
      },
      {
        path: "candidate/exams/:examId/completed",
        Component: () => (
          <RequireCandidateAuth>
            <CandidateCompleted />
          </RequireCandidateAuth>
        ),
      },
      {
        path: "dashboard",
        Component: () => (
          <RequireAuth>
            <Dashboard />
          </RequireAuth>
        ),
      },
      {
        path: "manage",
        Component: () => (
          <RequireAuth>
            <ManageOnlineTest />
          </RequireAuth>
        ),
      },
      {
        path: "manage/:examId",
        Component: () => (
          <RequireAuth>
            <ManageOnlineTest />
          </RequireAuth>
        ),
      },
      {
        path: "exams/:examId/candidates",
        Component: () => (
          <RequireAuth>
            <CandidatesList />
          </RequireAuth>
        ),
      },
      {
        path: "exams/:examId/candidates/:candidateId/result",
        Component: () => (
          <RequireAuth>
            <CandidateResult />
          </RequireAuth>
        ),
      },
    ],
  },
]);