import { useState } from "react";
import EntityStepper from "./components/EntityStepper.tsx";
import ResultsPage from "./components/ResultsPage.tsx";
import type { EntityDef } from "./data/schema.ts";
import { entities } from "./data/schema.ts";

export interface FieldFeedback {
  approved: boolean;
  comment: string;
  suggestedChange?: string;
}

export interface EntityResponse {
  entityId: string;
  fieldFeedback: Record<string, FieldFeedback>;
  questionAnswers: Record<number, string>;
  additionalFields: { name: string; type: string; description: string }[];
  generalNotes: string;
  reviewed: boolean;
}

export type AppPage = "questionnaire" | "results";

function createEmptyResponse(entity: EntityDef): EntityResponse {
  const fieldFeedback: Record<string, FieldFeedback> = {};
  entity.fields.forEach((f) => {
    fieldFeedback[f.name] = { approved: true, comment: "" };
  });
  const questionAnswers: Record<number, string> = {};
  entity.questions.forEach((_, i) => {
    questionAnswers[i] = "";
  });
  return {
    entityId: entity.id,
    fieldFeedback,
    questionAnswers,
    additionalFields: [],
    generalNotes: "",
    reviewed: false,
  };
}

export default function App() {
  const [page, setPage] = useState<AppPage>("questionnaire");
  const [respondentName, setRespondentName] = useState("");
  const [currentEntityIndex, setCurrentEntityIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, EntityResponse>>(
    () => {
      const r: Record<string, EntityResponse> = {};
      entities.forEach((e) => {
        r[e.id] = createEmptyResponse(e);
      });
      return r;
    }
  );

  const updateResponse = (entityId: string, updated: EntityResponse) => {
    setResponses((prev) => ({ ...prev, [entityId]: updated }));
  };

  const handleFinish = () => {
    setPage("results");
  };

  const handleBackToQuestionnaire = () => {
    setPage("questionnaire");
  };

  const handleRestart = () => {
    setPage("questionnaire");
    setRespondentName("");
    setCurrentEntityIndex(0);
    const r: Record<string, EntityResponse> = {};
    entities.forEach((e) => {
      r[e.id] = createEmptyResponse(e);
    });
    setResponses(r);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {page === "questionnaire" && (
        <EntityStepper
          entities={entities}
          responses={responses}
          currentIndex={currentEntityIndex}
          onIndexChange={setCurrentEntityIndex}
          onUpdateResponse={updateResponse}
          onFinish={handleFinish}
          respondentName={respondentName}
          onNameChange={setRespondentName}
        />
      )}
      {page === "results" && (
        <ResultsPage
          responses={responses}
          entities={entities}
          respondentName={respondentName}
          onBack={handleBackToQuestionnaire}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}
