import Router from "./components/Router";
import Dock from "./components/Dock";
import { Toaster } from "./components/ui/sonner";
import { TooltipProvider } from "./components/ui/tooltip";
import { useAndroidBackNavigation } from "./hooks/useAndroidBackNavigation";
import { useDisableContextMenu } from "./hooks/useDisableContextMenu";
import { useNavigationScroll } from "./hooks/useNavigationScroll";

const App = () => {
    useNavigationScroll();
    useAndroidBackNavigation();
    useDisableContextMenu();

    return (
        <TooltipProvider delayDuration={150}>
            {/* max-w-md keeps the phone layout honest when the same build is
                opened in a desktop browser during development. */}
            <div className="mx-auto min-h-svh max-w-md">
                <Router />
                <Dock />
                <Toaster
                    position="top-center"
                    swipeDirections={["top", "left", "right", "bottom"]}
                />
            </div>
        </TooltipProvider>
    );
};

export default App;
