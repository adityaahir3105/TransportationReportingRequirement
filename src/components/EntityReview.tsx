import { useState } from "react";
import {
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  StickyNote,
  ClipboardList,
  Info,
} from "lucide-react";
import type { EntityDef, FieldDef } from "../data/schema.ts";
import type { EntityResponse, FieldFeedback } from "../App.tsx";

interface Props {
  entity: EntityDef;
  response: EntityResponse;
  onUpdate: (updated: EntityResponse) => void;
}

function FieldRow({
  field,
  feedback,
  onFeedbackChange,
}: {
  field: FieldDef;
  feedback: FieldFeedback;
  onFeedbackChange: (fb: FieldFeedback) => void;
}) {
  const [showComment, setShowComment] = useState(!!feedback.comment);

  return (
    <div
      className={`border rounded-xl p-4 transition-colors ${
        !feedback.approved
          ? "border-red-200 bg-red-50/50"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Approve/Reject toggle */}
        <div className="flex gap-1 pt-0.5">
          <button
            onClick={() => onFeedbackChange({ ...feedback, approved: true })}
            className={`p-1.5 rounded-lg transition-colors ${
              feedback.approved
                ? "bg-green-100 text-green-600"
                : "text-slate-300 hover:text-green-400 hover:bg-green-50"
            }`}
            title="Looks good"
          >
            <ThumbsUp className="w-4 h-4" />
          </button>
          <button
            onClick={() => onFeedbackChange({ ...feedback, approved: false })}
            className={`p-1.5 rounded-lg transition-colors ${
              !feedback.approved
                ? "bg-red-100 text-red-600"
                : "text-slate-300 hover:text-red-400 hover:bg-red-50"
            }`}
            title="Needs change"
          >
            <ThumbsDown className="w-4 h-4" />
          </button>
        </div>

        {/* Field info - simple */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-800">
            {field.simpleDescription}
          </p>
          {field.enumValues && (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {field.enumValues.map((v) => (
                <span
                  key={v}
                  className="px-2 py-0.5 rounded-full bg-slate-100 text-xs text-slate-600"
                >
                  {v.replace(/_/g, " ")}
                </span>
              ))}
            </div>
          )}
          {!field.required && !field.isPrimaryKey && (
            <span className="inline-block mt-1 text-xs text-slate-400 italic">
              (Optional — not required)
            </span>
          )}
        </div>

        {/* Comment toggle */}
        <button
          onClick={() => setShowComment(!showComment)}
          className={`p-1.5 rounded-lg hover:bg-slate-100 ${
            feedback.comment ? "text-blue-600" : "text-slate-400"
          }`}
          title="Add a comment"
        >
          <MessageSquare className="w-4 h-4" />
        </button>
      </div>

      {/* Comment area */}
      {showComment && (
        <div className="mt-3 ml-12">
          <textarea
            value={feedback.comment}
            onChange={(e) =>
              onFeedbackChange({ ...feedback, comment: e.target.value })
            }
            placeholder="Write your comment or suggestion here..."
            rows={2}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>
      )}
    </div>
  );
}

export default function EntityReview({ entity, response, onUpdate }: Props) {
  const [showFields, setShowFields] = useState(true);
  const [showQuestions, setShowQuestions] = useState(true);
  const [showAddField, setShowAddField] = useState(false);
  const [newFieldName, setNewFieldName] = useState("");
  const [newFieldType, setNewFieldType] = useState("string");
  const [newFieldDesc, setNewFieldDesc] = useState("");

  const updateFieldFeedback = (fieldName: string, fb: FieldFeedback) => {
    onUpdate({
      ...response,
      fieldFeedback: { ...response.fieldFeedback, [fieldName]: fb },
    });
  };

  const updateQuestionAnswer = (index: number, answer: string) => {
    onUpdate({
      ...response,
      questionAnswers: { ...response.questionAnswers, [index]: answer },
    });
  };

  const addField = () => {
    if (!newFieldDesc.trim()) return;
    onUpdate({
      ...response,
      additionalFields: [
        ...response.additionalFields,
        {
          name: newFieldName.trim().toLowerCase().replace(/\s+/g, "_") || "new_field",
          type: newFieldType,
          description: newFieldDesc.trim(),
        },
      ],
    });
    setNewFieldName("");
    setNewFieldType("string");
    setNewFieldDesc("");
    setShowAddField(false);
  };

  const removeAdditionalField = (index: number) => {
    onUpdate({
      ...response,
      additionalFields: response.additionalFields.filter((_, i) => i !== index),
    });
  };

  const approvedCount = Object.values(response.fieldFeedback).filter(
    (f) => f.approved
  ).length;
  const flaggedCount = Object.values(response.fieldFeedback).filter(
    (f) => !f.approved
  ).length;
  const answeredCount = Object.values(response.questionAnswers).filter(
    (a) => a.trim() !== ""
  ).length;

  return (
    <div className="space-y-8">
      {/* Entity header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <h3 className="text-xl font-black text-slate-900 mb-2">
          {entity.simpleDisplayName}
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          {entity.simpleDescription}
        </p>
        <div className="flex flex-wrap gap-4 mt-4">
          <div className="flex items-center gap-2 text-sm">
            <ThumbsUp className="w-4 h-4 text-green-500" />
            <span className="text-green-700">{approvedCount} approved</span>
          </div>
          {flaggedCount > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <ThumbsDown className="w-4 h-4 text-red-500" />
              <span className="text-red-700">{flaggedCount} needs change</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm">
            <HelpCircle className="w-4 h-4 text-blue-400" />
            <span className="text-blue-700">
              {answeredCount}/{entity.questions.length} questions answered
            </span>
          </div>
        </div>
      </div>

      {/* Info tip */}
      <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-xl p-4">
        <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
        <div className="text-sm text-blue-700">
          <strong>How to review:</strong> Below you'll see what information the app will store. 
          If it looks right, click 👍. If something is wrong or needs changing, click 👎 and leave a comment.
        </div>
      </div>

      {/* Fields section */}
      <section>
        <button
          onClick={() => setShowFields(!showFields)}
          className="flex items-center gap-2 w-full text-left mb-4"
        >
          <ClipboardList className="w-5 h-5 text-slate-600" />
          <h4 className="text-lg font-bold text-slate-800 flex-1">
            Information we'll store
          </h4>
          {showFields ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </button>

        {showFields && (
          <div className="space-y-3">
            {entity.fields.map((field) => (
              <FieldRow
                key={field.name}
                field={field}
                feedback={response.fieldFeedback[field.name]}
                onFeedbackChange={(fb) => updateFieldFeedback(field.name, fb)}
              />
            ))}

            {/* Additional fields suggested */}
            {response.additionalFields.length > 0 && (
              <div className="mt-4 border-t border-dashed border-slate-300 pt-4">
                <div className="text-sm font-bold text-green-700 mb-3">
                  Your suggestions
                </div>
                {response.additionalFields.map((af, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg mb-2"
                  >
                    <Plus className="w-4 h-4 text-green-600 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-green-800">
                        {af.description}
                      </p>
                    </div>
                    <button
                      onClick={() => removeAdditionalField(i)}
                      className="text-red-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add field form */}
            {showAddField ? (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg mt-4">
                <div className="text-sm font-bold text-slate-700 mb-3">
                  Want to add something else? Tell us!
                </div>
                <div className="space-y-3 mb-3">
                  <textarea
                    value={newFieldDesc}
                    onChange={(e) => setNewFieldDesc(e.target.value)}
                    placeholder="e.g. We should also store operator's Aadhar number..."
                    rows={2}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={addField}
                    disabled={!newFieldDesc.trim()}
                    className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-500 disabled:opacity-40"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => setShowAddField(false)}
                    className="px-4 py-2 rounded-lg bg-slate-200 text-slate-600 text-sm font-bold hover:bg-slate-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowAddField(true)}
                className="flex items-center gap-2 px-4 py-2 mt-2 rounded-lg border-2 border-dashed border-slate-300 text-slate-500 hover:border-blue-400 hover:text-blue-600 text-sm font-medium transition-colors w-full justify-center"
              >
                <Plus className="w-4 h-4" />
                Want to add something? Click here
              </button>
            )}
          </div>
        )}
      </section>

      {/* Questions section */}
      <section>
        <button
          onClick={() => setShowQuestions(!showQuestions)}
          className="flex items-center gap-2 w-full text-left mb-4"
        >
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h4 className="text-lg font-bold text-slate-800 flex-1">
            Questions ({answeredCount}/{entity.questions.length} answered)
          </h4>
          {showQuestions ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </button>

        {showQuestions && (
          <div className="space-y-4">
            {entity.questions.map((q, i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <span className="shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-800 mb-2">
                      {q}
                    </p>
                    <textarea
                      value={response.questionAnswers[i] || ""}
                      onChange={(e) => updateQuestionAnswer(i, e.target.value)}
                      placeholder="Type your answer here..."
                      rows={2}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* General notes */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <StickyNote className="w-5 h-5 text-amber-600" />
          <h4 className="text-lg font-bold text-slate-800">
            Any other thoughts? ({entity.simpleDisplayName})
          </h4>
        </div>
        <textarea
          value={response.generalNotes}
          onChange={(e) =>
            onUpdate({ ...response, generalNotes: e.target.value })
          }
          placeholder="Anything else you think we missed or should add..."
          rows={3}
          className="w-full px-4 py-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-white"
        />
      </section>
    </div>
  );
}
