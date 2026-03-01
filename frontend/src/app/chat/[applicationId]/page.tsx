"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { MessageCircle, SendHorizonal } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/contexts/AuthContext";
import { apiGet, apiPost, ApiError } from "@/lib/api";
import { ChatMessage, ChatThread, Role } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const POLL_INTERVAL_MS = 4000;

function formatDateTime(value?: string | null) {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  return date.toLocaleString();
}

export default function ApplicationChatPage() {
  const params = useParams<{ applicationId: string }>();
  const applicationId = Number(params.applicationId);

  const { user, token } = useAuth();
  const [thread, setThread] = useState<ChatThread | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [draftMessage, setDraftMessage] = useState("");
  const [error, setError] = useState("");
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

  const loadThread = useCallback(async (silent = false) => {
    if (!token) {
      return;
    }
    if (!applicationId || Number.isNaN(applicationId)) {
      setError("Invalid application id.");
      setLoading(false);
      return;
    }

    if (!silent) {
      setLoading(true);
    }

    try {
      const data = await apiGet<ChatThread>(`/chats/applications/${applicationId}`, token);
      setThread(data);
      setError("");
      setLastSyncedAt(new Date());
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Could not load chat.");
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, [applicationId, token]);

  useEffect(() => {
    loadThread(false);
  }, [loadThread]);

  useEffect(() => {
    if (!token || !applicationId || Number.isNaN(applicationId)) {
      return;
    }

    const timer = window.setInterval(() => {
      loadThread(true);
    }, POLL_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [applicationId, loadThread, token]);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [thread?.messages.length]);

  const counterpartName = useMemo(() => {
    if (!thread || !user) {
      return "participant";
    }
    return user.role === Role.RECRUITER ? thread.candidateName || "candidate" : thread.recruiterName || "recruiter";
  }, [thread, user]);

  const handleSendMessage = async () => {
    if (!token || !thread) {
      return;
    }

    const message = draftMessage.trim();
    if (!message) {
      return;
    }

    setSending(true);
    setError("");

    try {
      const created = await apiPost<ChatMessage>(`/chats/applications/${thread.applicationId}/messages`, { message }, token);
      setThread((prev) => prev ? { ...prev, messages: [...prev.messages, created] } : prev);
      setDraftMessage("");
      setLastSyncedAt(new Date());
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Could not send message.");
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <RequireAuth>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Navbar />

        <main className="mx-auto max-w-5xl px-4 py-8 lg:px-8">
          {user?.role !== Role.CANDIDATE && user?.role !== Role.RECRUITER ? (
            <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
              <CardContent className="p-8 text-center">
                <p className="text-lg font-semibold">Chat is available for candidates and recruiters only.</p>
              </CardContent>
            </Card>
          ) : loading ? (
            <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
              <CardContent className="p-8 text-center">Loading chat...</CardContent>
            </Card>
          ) : !thread ? (
            <Card className="border-red-200 dark:border-red-900/40 dark:bg-red-950/20">
              <CardContent className="p-8 text-center text-red-700 dark:text-red-300">
                {error || "Chat not available for this application."}
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="text-3xl font-extrabold tracking-tight">{thread.jobTitle || "Application Chat"}</h1>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {thread.companyName ? `${thread.companyName} • ` : ""}Chat with {counterpartName}
                  </p>
                  {lastSyncedAt ? (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Last synced at {lastSyncedAt.toLocaleTimeString()}
                    </p>
                  ) : null}
                </div>
                <div className="flex gap-2">
                  <Link href="/applications"><Button variant="outline">Back to Applications</Button></Link>
                  {thread.jobId ? (
                    <Link href={`/jobs/${thread.jobId}`}><Button variant="outline">View Job</Button></Link>
                  ) : null}
                </div>
              </div>

              {error ? (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300">
                  {error}
                </div>
              ) : null}

              <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <MessageCircle className="h-5 w-5 text-primary" />
                    Messages
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="h-[52vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/60">
                    {thread.messages.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                        No messages yet. Start the conversation.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {thread.messages.map((message) => (
                          <div key={message.id} className={`flex ${message.mine ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                              message.mine
                                ? "bg-primary text-primary-foreground"
                                : "border border-slate-200 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                            }`}>
                              {!message.mine ? (
                                <p className="mb-1 text-[11px] font-semibold opacity-80">
                                  {message.senderName || "Participant"}
                                </p>
                              ) : null}
                              <p className="whitespace-pre-wrap">{message.message}</p>
                              <p className={`mt-1 text-[10px] ${message.mine ? "text-primary-foreground/80" : "text-slate-500 dark:text-slate-400"}`}>
                                {formatDateTime(message.createdAt)}
                              </p>
                            </div>
                          </div>
                        ))}
                        <div ref={endOfMessagesRef} />
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/50">
                    <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">
                      This chat is visible only to the candidate and the recruiter for this application.
                    </p>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <textarea
                        rows={3}
                        value={draftMessage}
                        onChange={(e) => setDraftMessage(e.target.value)}
                        placeholder="Type your message..."
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      />
                      <Button
                        className="sm:h-auto sm:min-w-32"
                        onClick={handleSendMessage}
                        disabled={sending || !draftMessage.trim()}
                      >
                        <SendHorizonal className="mr-1.5 h-4 w-4" />
                        {sending ? "Sending..." : "Send"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </main>
      </div>
    </RequireAuth>
  );
}
