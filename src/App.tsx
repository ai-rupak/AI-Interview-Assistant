import { Button } from "@/components/ui/button";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/clerk-react";
import { Router, Routes, Route } from "react-router-dom";
import { PublicLayout } from "./layouts/public-layout";
import HomePage from "./pages/HomePage";
import AuthenticationLayout from "./layouts/auth-layout";
import SignUp from "./pages/SignUp";
import SignInPage from "./pages/SignIn";
import ProtectRoutes from "./layouts/protected-routes";
import { MainLayout } from "./layouts/main-layout";
import { Generate } from "./components/generate";
import Dashboard from "./pages/dashboard";
import { CreateEditPage } from "./pages/create-edit-page";
import MockLoadPage from "./pages/mock-load-pages";
import MockInterviewPage from "./pages/mock-interview-page";
import Feedback from "./pages/feedback";

function App() {
  return (
      // {/* Global Auth UI */}
      // <header className="p-4 flex justify-end">
      //   <SignedOut>
      //     <SignInButton />
      //   </SignedOut>
      //   <SignedIn>
      //     <UserButton />
      //   </SignedIn>
      // </header>
    <Routes>

      {/* public Routes */}
      
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          {/* <Route path="/contact" element={<HomePage />} />
          <Route path="/about-us" element={<HomePage />} /> */}
        </Route>

      {/* authentication routes */}
      
        <Route element={<AuthenticationLayout />}>
          <Route path="/sign-in" element={<SignInPage/>} />
          <Route path="/sign-up" element={<SignUp />} />
        </Route>

      {/* protected Routes */}
      <Route element={<ProtectRoutes><MainLayout/>
      </ProtectRoutes>}>
        {/* add all the protect routes */}
          <Route element={<Generate />} path="/generate">
          <Route index element={<Dashboard />} />
          <Route path=":interviewId" element={<CreateEditPage />} />
          <Route path="interview/:interviewId" element={<MockLoadPage />} />
          <Route path="interview/:interviewId/start" element={<MockInterviewPage />} />
          <Route path="feedback/:interviewId" element={<Feedback />} />
          </Route>
      </Route>
    </Routes>
  );
}

export default App;
