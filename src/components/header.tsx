import { cn } from "@/lib/utils";
import { useAuth } from "@clerk/clerk-react";
import { Container } from "./Container";
import { LogoContainer } from "./logo-container";
import { NavLink } from "react-router-dom";
import { NavigationRoutes } from "./navigation-routes";
import { ProfileContainer } from "./profile-container";
import ToggleContainer from "./toggle-container";

const Header = () => {
    const { userId } = useAuth();

  return (
    <header
      className={cn("w-full border-b border-gray-800 bg-black/95 backdrop-blur-sm duration-150 transition-all ease-in-out sticky top-0 z-50")}
    >
        <Container>
        <div className="flex items-center gap-4 w-full py-1">
          {/* logo section */}
          <LogoContainer />

          {/* navigation section */}
          <nav className="hidden md:flex items-center gap-3 ml-8">
            <NavigationRoutes/>
            {userId && (
              <NavLink
                to={"/generate"}
                className={({ isActive }) =>
                  cn(
                    "text-base text-gray-300 hover:text-orange-400 transition-colors px-3 py-2 rounded-lg hover:bg-gray-800 ml-2",
                    isActive && "text-orange-400 font-semibold bg-gray-800"
                  )
                }
              >
                Take An Interview
              </NavLink>
            )}
          </nav>

          <div className="ml-auto flex items-center gap-6">
            {/* profile section */}
            <ProfileContainer />

            {/* mobile toggle section */}
            <ToggleContainer/>
          </div>
        </div>
      </Container>

    </header>
  )
}

export default Header