import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Database,
  Menu,
  X,
} from "lucide-react";
import type { EntityDef } from "../data/schema.ts";
import { categoryLabels } from "../data/schema.ts";
import type { EntityResponse } from "../App.tsx";
import EntityReview from "./EntityReview.tsx";

interface Props {
  entities: EntityDef[];
  responses: Record<string, EntityResponse>;
  currentIndex: number;
  onIndexChange: (i: number) => void;
  onUpdateResponse: (entityId: string, updated: EntityResponse) => void;
  onFinish: () => void;
  respondentName: string;
  onNameChange: (name: string) => void;
}

export default function EntityStepper({
  entities,
  responses,
  currentIndex,
  onIndexChange,
  onUpdateResponse,
  onFinish,
  respondentName,
  onNameChange,
}: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const entity = entities[currentIndex];
  const response = responses[entity.id];
  const progress =
    Object.values(responses).filter((r) => r.reviewed).length / entities.length;

  const handleMarkReviewed = () => {
    onUpdateResponse(entity.id, { ...response, reviewed: true });
    if (currentIndex < entities.length - 1) {
      onIndexChange(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) onIndexChange(currentIndex - 1);
  };

  const handleNext = () => {
    if (currentIndex < entities.length - 1) onIndexChange(currentIndex + 1);
  };

  const reviewedCount = Object.values(responses).filter(
    (r) => r.reviewed
  ).length;

  return (
    <div className="min-h-screen flex">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-72 bg-slate-900 text-white flex flex-col z-50 transform transition-transform lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-5 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-400" />
            <span className="font-bold text-sm">App Review</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-slate-700">
          <div className="text-xs text-slate-400 mb-1">Your Name</div>
          <input
            type="text"
            value={respondentName}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Enter your name..."
            className="w-full px-3 py-1.5 rounded-md bg-slate-800 border border-slate-600 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 mb-3"
          />
          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>Progress</span>
              <span>
                {reviewedCount}/{entities.length}
              </span>
            </div>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all duration-300"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-2">
          {["master", "transactional", "generated", "system"].map((cat) => {
            const catEntities = entities.filter((e) => e.category === cat);
            if (catEntities.length === 0) return null;
            return (
              <div key={cat} className="mb-2">
                <div className="px-4 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {categoryLabels[cat].simpleLabel}
                </div>
                {catEntities.map((e) => {
                  const idx = entities.indexOf(e);
                  const isActive = idx === currentIndex;
                  const isReviewed = responses[e.id].reviewed;
                  return (
                    <button
                      key={e.id}
                      onClick={() => {
                        onIndexChange(idx);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors ${
                        isActive
                          ? "bg-blue-600/20 text-blue-400 border-r-2 border-blue-400"
                          : "text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      {isReviewed ? (
                        <Check className="w-4 h-4 text-green-400 shrink-0" />
                      ) : (
                        <span className="w-4 h-4 rounded-full border border-slate-600 shrink-0" />
                      )}
                      <span className="truncate">{e.simpleDisplayName}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <button
            onClick={onFinish}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-green-600 hover:bg-green-500 text-white font-bold text-sm transition-colors"
          >
            <Check className="w-4 h-4" />
            Done — View Results
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center gap-4">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-slate-600 hover:text-slate-900"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-slate-400">
              Section {currentIndex + 1} / {entities.length} —{" "}
              {categoryLabels[entity.category].simpleLabel}
            </div>
            <h2 className="text-lg font-bold text-slate-900 truncate">
              {entity.simpleDisplayName}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNext}
              disabled={currentIndex === entities.length - 1}
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
          <EntityReview
            entity={entity}
            response={response}
            onUpdate={(updated) => onUpdateResponse(entity.id, updated)}
          />

          {/* Bottom navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-200">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-medium"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>

            <button
              onClick={handleMarkReviewed}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold text-sm transition-colors ${
                response.reviewed
                  ? "bg-green-100 text-green-700 hover:bg-green-200"
                  : "bg-blue-600 text-white hover:bg-blue-500"
              }`}
            >
              <Check className="w-4 h-4" />
              {response.reviewed
                ? "Done — Next"
                : currentIndex < entities.length - 1
                ? "Mark Done & Next"
                : "Mark Done"}
            </button>

            <button
              onClick={handleNext}
              disabled={currentIndex === entities.length - 1}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-medium"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
