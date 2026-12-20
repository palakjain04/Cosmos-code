import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./index.css";
import { TaxonomyProvider } from "./hooks/useTaxonomy";
import { AppShell } from "./layouts/AppShell";
import { AssistantPage } from "./pages/AssistantPage";
import { ComingSoonPage } from "./pages/ComingSoonPage";
import { EntityPage } from "./pages/EntityPage";
import { CountriesIndexPage, MissionsIndexPage, TopicsIndexPage } from "./pages/IndexPages";
import { ExplorePage } from "./pages/ExplorePage";
import { LibraryPage } from "./pages/LibraryPage";
import { OpportunitiesPage } from "./pages/OpportunitiesPage";
import { IndiaPage } from "./pages/IndiaPage";
import { TimelinePage } from "./pages/TimelinePage";
import { WorldMapPage } from "./pages/WorldMapPage";
import { QuizPage } from "./pages/QuizPage";
import { PaperPage } from "./pages/PaperPage";
import { PapersPage } from "./pages/PapersPage";
import { ResearchMapPage } from "./pages/ResearchMapPage";
import { SearchPage } from "./pages/SearchPage";
import { TrendsPage } from "./pages/TrendsPage";

const soon = (title: string, stage: string) => <ComingSoonPage title={title} stage={stage} />;

function RouteErrorFallback() {
  return (
    <div className="container-cosmos py-20 text-center">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="mt-2 text-2xl font-semibold text-navy-900">We hit an unexpected orbit</h1>
      <p className="mt-2 text-sm text-navy-500">Try refreshing the page or returning to the Explore view.</p>
      <a href="/" className="mt-6 inline-block rounded-full bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600">
        Back to COSMOS
      </a>
    </div>
  );
}

const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <RouteErrorFallback />,
    children: [
      { path: "/", element: <ExplorePage /> },
      { path: "/search", element: <SearchPage /> },
      { path: "/papers", element: <PapersPage /> },
      { path: "/papers/:id", element: <PaperPage /> },
      { path: "/topics", element: <TopicsIndexPage /> },
      { path: "/topics/:id", element: <EntityPage key="topic" kind="topic" /> },
      { path: "/countries", element: <CountriesIndexPage /> },
      { path: "/countries/:id", element: <EntityPage key="country" kind="country" /> },
      { path: "/missions", element: <MissionsIndexPage /> },
      { path: "/missions/:id", element: <EntityPage key="mission" kind="mission" /> },
      { path: "/map", element: <ResearchMapPage /> },
      { path: "/trends", element: <TrendsPage /> },
      { path: "/opportunities", element: <OpportunitiesPage /> },
      { path: "/assistant", element: <AssistantPage /> },
      { path: "/library", element: <LibraryPage /> },
      { path: "/quiz", element: <QuizPage /> },
      { path: "/india", element: <IndiaPage /> },
      { path: "/world", element: <WorldMapPage /> },
      { path: "/timeline", element: <TimelinePage /> },
      { path: "*", element: soon("Lost in space", "404") },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <TaxonomyProvider>
      <RouterProvider router={router} />
    </TaxonomyProvider>
  </React.StrictMode>,
);
