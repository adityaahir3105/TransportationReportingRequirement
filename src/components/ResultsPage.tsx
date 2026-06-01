import {
  Download,
  ArrowLeft,
  RotateCcw,
  CheckCircle,
  ThumbsDown,
  HelpCircle,
  Plus,
  StickyNote,
  Truck,
  Copy,
  Check,
  MessageCircle,
} from "lucide-react";
import { useState } from "react";
import type { EntityDef } from "../data/schema.ts";
import { categoryLabels } from "../data/schema.ts";
import type { EntityResponse } from "../App.tsx";

interface Props {
  responses: Record<string, EntityResponse>;
  entities: EntityDef[];
  respondentName: string;
  onBack: () => void;
  onRestart: () => void;
}

export default function ResultsPage({
  responses,
  entities,
  respondentName,
  onBack,
  onRestart,
}: Props) {
  const [copied, setCopied] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"summary" | "whatsapp" | "json">(
    "summary"
  );

  const reviewedEntities = entities.filter((e) => responses[e.id].reviewed);
  const totalFields = entities.reduce((s, e) => s + e.fields.length, 0);
  const flaggedFields = entities.reduce(
    (s, e) =>
      s +
      Object.values(responses[e.id].fieldFeedback).filter((f) => !f.approved)
        .length,
    0
  );
  const totalQuestions = entities.reduce((s, e) => s + e.questions.length, 0);
  const answeredQuestions = entities.reduce(
    (s, e) =>
      s +
      Object.values(responses[e.id].questionAnswers).filter(
        (a) => a.trim() !== ""
      ).length,
    0
  );
  const suggestedFields = entities.reduce(
    (s, e) => s + responses[e.id].additionalFields.length,
    0
  );

  const buildExportData = () => {
    return {
      meta: {
        respondent: respondentName,
        exportedAt: new Date().toISOString(),
        totalEntities: entities.length,
        reviewedEntities: reviewedEntities.length,
      },
      entities: entities.map((e) => {
        const r = responses[e.id];
        return {
          name: e.name,
          displayName: e.displayName,
          category: e.category,
          reviewed: r.reviewed,
          fields: e.fields.map((f) => ({
            name: f.name,
            type: f.type,
            required: f.required,
            isPrimaryKey: f.isPrimaryKey || false,
            isForeignKey: f.isForeignKey || false,
            fkRef: f.fkRef || null,
            enumValues: f.enumValues || null,
            approved: r.fieldFeedback[f.name]?.approved ?? true,
            comment: r.fieldFeedback[f.name]?.comment || null,
          })),
          suggestedNewFields: r.additionalFields,
          questionAnswers: e.questions.map((q, i) => ({
            question: q,
            answer: r.questionAnswers[i] || "",
          })),
          generalNotes: r.generalNotes || null,
        };
      }),
    };
  };

  const buildWhatsAppText = () => {
    let text = `📋 *Transportation Reporting App — Review by ${respondentName}*\n`;
    text += `📅 ${new Date().toLocaleDateString("en-IN")}\n`;
    text += `✅ ${reviewedEntities.length}/${entities.length} sections reviewed\n`;
    text += `👎 ${flaggedFields} items flagged for change\n`;
    text += `💬 ${answeredQuestions}/${totalQuestions} questions answered\n`;
    text += `➕ ${suggestedFields} new suggestions\n`;
    text += `\n${"─".repeat(30)}\n`;

    entities.forEach((e) => {
      const r = responses[e.id];
      const flagged = Object.entries(r.fieldFeedback).filter(
        ([, fb]) => !fb.approved
      );
      const commented = Object.entries(r.fieldFeedback).filter(
        ([, fb]) => fb.comment && fb.approved
      );
      const answered = Object.entries(r.questionAnswers).filter(
        ([, a]) => a.trim() !== ""
      );

      const hasContent =
        flagged.length > 0 ||
        commented.length > 0 ||
        r.additionalFields.length > 0 ||
        answered.length > 0 ||
        r.generalNotes;

      if (!hasContent && !r.reviewed) return;

      text += `\n*${e.simpleDisplayName}*`;
      text += r.reviewed ? " ✅\n" : " ⬜\n";

      if (flagged.length > 0) {
        text += `\n👎 *Needs change:*\n`;
        flagged.forEach(([name, fb]) => {
          const field = e.fields.find((f) => f.name === name);
          text += `  • ${field?.simpleDescription || name}`;
          if (fb.comment) text += ` — "${fb.comment}"`;
          text += `\n`;
        });
      }

      if (commented.length > 0) {
        text += `\n💬 *Comments:*\n`;
        commented.forEach(([name, fb]) => {
          const field = e.fields.find((f) => f.name === name);
          text += `  • ${field?.simpleDescription || name} — "${fb.comment}"\n`;
        });
      }

      if (r.additionalFields.length > 0) {
        text += `\n➕ *Suggested additions:*\n`;
        r.additionalFields.forEach((af) => {
          text += `  • ${af.description}\n`;
        });
      }

      if (answered.length > 0) {
        text += `\n❓ *Answers:*\n`;
        answered.forEach(([idx, answer]) => {
          text += `  Q: ${e.questions[Number(idx)]}\n`;
          text += `  A: ${answer}\n\n`;
        });
      }

      if (r.generalNotes) {
        text += `\n📝 *Note:* ${r.generalNotes}\n`;
      }

      text += `${"─".repeat(30)}\n`;
    });

    return text;
  };

  const handleDownloadJSON = () => {
    const data = buildExportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `schema-review-${respondentName.toLowerCase().replace(/\s+/g, "-")}-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Truck className="w-5 h-5 text-blue-600" />
            <h1 className="text-lg font-bold text-slate-900">
              Review Complete!
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onBack}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 text-sm font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              Go Back
            </button>
            <button
              onClick={onRestart}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 text-sm font-medium"
            >
              <RotateCcw className="w-4 h-4" />
              Start Over
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Stats cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
            <div className="text-2xl font-black text-blue-600">
              {reviewedEntities.length}/{entities.length}
            </div>
            <div className="text-xs text-slate-500 mt-1">Sections Reviewed</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
            <div className="text-2xl font-black text-red-600">
              {flaggedFields}
            </div>
            <div className="text-xs text-slate-500 mt-1">Flagged for Change</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
            <div className="text-2xl font-black text-purple-600">
              {answeredQuestions}/{totalQuestions}
            </div>
            <div className="text-xs text-slate-500 mt-1">Questions Answered</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
            <div className="text-2xl font-black text-amber-600">
              {suggestedFields}
            </div>
            <div className="text-xs text-slate-500 mt-1">New Suggestions</div>
          </div>
        </div>

        {/* Share section */}
        <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-8">
          <h3 className="text-lg font-bold text-green-800 mb-2">
            Ready to share with the developer!
          </h3>
          <p className="text-sm text-green-700 mb-4">
            Copy the summary below and send it via WhatsApp, or download the JSON file. 
            The developer can use either one.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleCopy(buildWhatsAppText(), "whatsapp-share")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-green-600 text-white font-bold text-sm hover:bg-green-500 transition-colors"
            >
              {copied === "whatsapp-share" ? (
                <>
                  <Check className="w-4 h-4" /> Copied!
                </>
              ) : (
                <>
                  <MessageCircle className="w-4 h-4" /> Copy for WhatsApp
                </>
              )}
            </button>
            <button
              onClick={handleDownloadJSON}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white font-bold text-sm hover:bg-blue-500 transition-colors"
            >
              <Download className="w-4 h-4" />
              JSON File Download
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-200 rounded-lg p-1 mb-6 w-fit">
          {(["summary", "whatsapp", "json"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-md text-sm font-bold transition-colors ${
                activeTab === tab
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {tab === "summary"
                ? "Summary"
                : tab === "whatsapp"
                ? "WhatsApp Preview"
                : "Developer JSON"}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === "summary" && (
          <div className="space-y-6">
            {entities.map((e) => {
              const r = responses[e.id];
              const flagged = Object.entries(r.fieldFeedback).filter(
                ([, fb]) => !fb.approved
              );
              const commented = Object.entries(r.fieldFeedback).filter(
                ([, fb]) => fb.comment
              );
              const answered = Object.entries(r.questionAnswers).filter(
                ([, a]) => a.trim() !== ""
              );
              const cat = categoryLabels[e.category];

              return (
                <div
                  key={e.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                >
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                    {r.reviewed ? (
                      <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                    ) : (
                      <span className="w-5 h-5 rounded-full border-2 border-slate-300 shrink-0" />
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900">
                          {e.simpleDisplayName}
                        </span>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded border ${cat.bg} ${cat.color}`}
                        >
                          {cat.simpleLabel}
                        </span>
                      </div>
                    </div>
                    {flagged.length > 0 && (
                      <span className="flex items-center gap-1 text-xs text-red-500 font-bold">
                        <ThumbsDown className="w-3.5 h-3.5" />
                        {flagged.length} flagged
                      </span>
                    )}
                  </div>

                  <div className="px-6 py-4 space-y-4">
                    {/* Flagged fields */}
                    {flagged.length > 0 && (
                      <div>
                        <div className="text-xs font-bold text-red-600 flex items-center gap-1 mb-2">
                          <ThumbsDown className="w-3.5 h-3.5" />
                          Needs change
                        </div>
                        {flagged.map(([name, fb]) => {
                          const field = e.fields.find((f) => f.name === name);
                          return (
                            <div
                              key={name}
                              className="flex items-start gap-2 text-sm text-red-700 bg-red-50 px-3 py-2 rounded mb-1"
                            >
                              <span className="font-medium">{field?.simpleDescription || name}</span>
                              {fb.comment && (
                                <span className="text-red-500">
                                  — {fb.comment}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Comments on approved fields */}
                    {commented.filter(([, fb]) => fb.approved).length > 0 && (
                      <div>
                        <div className="text-xs font-bold text-blue-600 flex items-center gap-1 mb-2">
                          <StickyNote className="w-3.5 h-3.5" />
                          Comments
                        </div>
                        {commented
                          .filter(([, fb]) => fb.approved)
                          .map(([name, fb]) => {
                            const field = e.fields.find((f) => f.name === name);
                            return (
                              <div
                                key={name}
                                className="flex items-start gap-2 text-sm text-blue-700 bg-blue-50 px-3 py-2 rounded mb-1"
                              >
                                <span className="font-medium">{field?.simpleDescription || name}</span>
                                <span className="text-blue-500">
                                  — {fb.comment}
                                </span>
                              </div>
                            );
                          })}
                      </div>
                    )}

                    {/* Suggested new fields */}
                    {r.additionalFields.length > 0 && (
                      <div>
                        <div className="text-xs font-bold text-green-600 flex items-center gap-1 mb-2">
                          <Plus className="w-3.5 h-3.5" />
                          New suggestions
                        </div>
                        {r.additionalFields.map((af, i) => (
                          <div
                            key={i}
                            className="flex items-start gap-2 text-sm text-green-700 bg-green-50 px-3 py-2 rounded mb-1"
                          >
                            <span className="font-medium">{af.description}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Question answers */}
                    {answered.length > 0 && (
                      <div>
                        <div className="text-xs font-bold text-purple-600 flex items-center gap-1 mb-2">
                          <HelpCircle className="w-3.5 h-3.5" />
                          Answers
                        </div>
                        {answered.map(([idx, answer]) => (
                          <div
                            key={idx}
                            className="text-sm bg-purple-50 px-3 py-2 rounded mb-1"
                          >
                            <div className="font-medium text-purple-800">
                              Q: {e.questions[Number(idx)]}
                            </div>
                            <div className="text-purple-600 mt-1">
                              A: {answer}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* General notes */}
                    {r.generalNotes && (
                      <div className="text-sm bg-amber-50 px-3 py-2 rounded">
                        <div className="text-xs font-bold text-amber-600 flex items-center gap-1 mb-1">
                          <StickyNote className="w-3.5 h-3.5" />
                          Note
                        </div>
                        <div className="text-amber-700">{r.generalNotes}</div>
                      </div>
                    )}

                    {/* Nothing to show */}
                    {flagged.length === 0 &&
                      commented.length === 0 &&
                      r.additionalFields.length === 0 &&
                      answered.length === 0 &&
                      !r.generalNotes && (
                        <div className="text-sm text-slate-400 italic">
                          All looks good. No comments or changes.
                        </div>
                      )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "whatsapp" && (
          <div className="relative">
            <button
              onClick={() => handleCopy(buildWhatsAppText(), "whatsapp-tab")}
              className="absolute top-3 right-3 flex items-center gap-1 px-3 py-1.5 rounded-md bg-green-600 text-white text-xs font-bold hover:bg-green-500 z-10"
            >
              {copied === "whatsapp-tab" ? (
                <>
                  <Check className="w-3 h-3" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" /> Copy for WhatsApp
                </>
              )}
            </button>
            <pre className="bg-white border border-slate-200 rounded-xl p-6 overflow-x-auto text-sm leading-relaxed max-h-[70vh] whitespace-pre-wrap font-sans">
              {buildWhatsAppText()}
            </pre>
          </div>
        )}

        {activeTab === "json" && (
          <div className="relative">
            <button
              onClick={() =>
                handleCopy(JSON.stringify(buildExportData(), null, 2), "json-tab")
              }
              className="absolute top-3 right-3 flex items-center gap-1 px-3 py-1.5 rounded-md bg-slate-700 text-white text-xs font-bold hover:bg-slate-600 z-10"
            >
              {copied === "json-tab" ? (
                <>
                  <Check className="w-3 h-3" /> Copied
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" /> Copy
                </>
              )}
            </button>
            <pre className="bg-slate-900 text-slate-100 rounded-xl p-6 overflow-x-auto text-xs leading-relaxed max-h-[70vh]">
              {JSON.stringify(buildExportData(), null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
