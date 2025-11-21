import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "./root";

export const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    component: IndexComponent,
});

function IndexComponent() {
    return (
        <div className="flex-1 flex items-center justify-center bg-gray-50 text-gray-500">
            <div className="text-center">
                <h2 className="text-xl font-semibold mb-2">Welcome to Notebook</h2>
                <p>Select a note to view or create a new one.</p>
            </div>
        </div>
    );
}
