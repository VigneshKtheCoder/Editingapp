import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Wand2, X, Send, Mic, Sparkles, Loader2 } from "lucide-react";
import { useListChatMessages, useSendChatMessage } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

interface AiChatPanelProps {
  projectId: number;
  onClose: () => void;
}

export function AiChatPanel({ projectId, onClose }: AiChatPanelProps) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const { data: messages, isLoading } = useListChatMessages(projectId, {
    query: {
      enabled: !!projectId,
      queryKey: ["chatMessages", projectId]
    }
  });

  const sendMutation = useSendChatMessage({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["chatMessages", projectId] });
        setInput("");
      }
    }
  });

  // Scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sendMutation.isPending) return;

    sendMutation.mutate({
      id: projectId,
      data: { content: input, applyEdits: true }
    });
  };

  return (
    <Card className="flex flex-col h-[400px] border-primary/20 bg-background/95 backdrop-blur shadow-[0_0_30px_rgba(0,0,0,0.5)]">
      <CardHeader className="p-3 border-b bg-primary/5 flex flex-row items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="bg-primary/20 p-1.5 rounded-md">
            <Wand2 className="h-4 w-4 text-primary" />
          </div>
          <CardTitle className="text-sm font-medium">Studio Assistant</CardTitle>
        </div>
        <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full hover:bg-black/20" onClick={onClose}>
          <X className="h-3 w-3" />
        </Button>
      </CardHeader>
      
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-4 pb-2">
          {isLoading ? (
            <div className="flex justify-center p-4">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          ) : messages?.length === 0 ? (
            <div className="text-center space-y-2 my-8">
              <Sparkles className="h-8 w-8 mx-auto text-primary/40" />
              <p className="text-xs text-muted-foreground max-w-[200px] mx-auto">
                Ask me to grade the footage, add cinematic transitions, or balance the audio.
              </p>
            </div>
          ) : (
            messages?.map((msg) => (
              <div 
                key={msg.id} 
                className={cn(
                  "flex flex-col max-w-[85%] rounded-lg px-3 py-2 text-sm",
                  msg.role === "user" 
                    ? "ml-auto bg-primary text-primary-foreground rounded-tr-none" 
                    : "mr-auto bg-muted/50 border border-border rounded-tl-none"
                )}
              >
                <span>{msg.content}</span>
                
                {/* Render edit operations if present and assistant */}
                {msg.role === "assistant" && msg.editOperations && msg.editOperations.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-border/50 flex flex-col gap-1.5">
                    <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Applied Edits</span>
                    {msg.editOperations.map((op, i) => (
                      <div key={i} className="flex items-center justify-between bg-black/20 rounded px-2 py-1 text-[11px]">
                        <span className="text-primary">{op.description}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
          
          {sendMutation.isPending && (
            <div className="mr-auto bg-muted/50 border border-border rounded-lg rounded-tl-none px-4 py-3 text-sm">
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-3 border-t bg-background shrink-0">
        <form onSubmit={handleSubmit} className="flex items-center gap-2 relative">
          <Input 
            placeholder="Type an editing command..." 
            className="pr-10 text-xs bg-sidebar border-border focus-visible:ring-1 focus-visible:ring-primary"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={sendMutation.isPending}
          />
          <div className="absolute right-2 top-0 bottom-0 flex items-center">
            {input.trim() ? (
              <Button type="submit" size="icon" variant="ghost" className="h-6 w-6 text-primary hover:bg-primary/20 rounded-full" disabled={sendMutation.isPending}>
                <Send className="h-3 w-3" />
              </Button>
            ) : (
              <Button type="button" size="icon" variant="ghost" className="h-6 w-6 text-muted-foreground hover:bg-accent rounded-full">
                <Mic className="h-3 w-3" />
              </Button>
            )}
          </div>
        </form>
      </div>
    </Card>
  );
}
