import { MainRoutes } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { NavLink } from "react-router-dom";


interface NavigationRoutesProps {
  isMobile?: boolean;
}
export const NavigationRoutes = ({
  isMobile = false,
}: NavigationRoutesProps) => {
  return (
    <ul
      className={cn(
        "flex items-center gap-6",
        isMobile && "items-start flex-col gap-8"
      )}
    >
      {MainRoutes.map((route) => (
        <NavLink
          key={route.href}
          to={route.href}
          className={({ isActive }) =>
            cn(
                    "text-base text-gray-300 hover:text-orange-400 transition-colors px-3 py-2 rounded-lg hover:bg-gray-800 ml-2",
                    isActive && "text-orange-400 font-semibold bg-gray-800"
                  )
          }
        >
          {route.label}
        </NavLink>
      ))}
    </ul>
  );
};