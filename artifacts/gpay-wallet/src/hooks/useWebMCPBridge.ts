import { useEffect, useRef, useCallback } from "react";

export interface MCPTool {
  name: string;
  description: string;
  handler: () => Promise<void> | void;
}

export function useWebMCPBridge(
  iframeRef: React.RefObject<HTMLIFrameElement>,
  tools: MCPTool[]
) {
  const toolsRef = useRef(tools);
  toolsRef.current = tools;

  const sendTools = useCallback(() => {
    iframeRef.current?.contentWindow?.postMessage(
      {
        source: "webmcp-host",
        type: "tools",
        tools: toolsRef.current.map(({ name, description }) => ({ name, description })),
      },
      "*"
    );
  }, [iframeRef]);

  useEffect(() => {
    sendTools();
  }, [tools, sendTools]);

  useEffect(() => {
    const handler = async (event: MessageEvent) => {
      if (event.data?.source !== "webmcp-agent") return;
      if (event.data.type === "ready") {
        sendTools();
      }
      if (event.data.type === "call-tool") {
        const { callId, name } = event.data;
        const tool = toolsRef.current.find((t) => t.name === name);
        try {
          if (tool) await tool.handler();
          iframeRef.current?.contentWindow?.postMessage(
            { source: "webmcp-host", type: "tool-result", callId, success: true },
            "*"
          );
        } catch (err) {
          iframeRef.current?.contentWindow?.postMessage(
            { source: "webmcp-host", type: "tool-result", callId, success: false, error: String(err) },
            "*"
          );
        }
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [sendTools, iframeRef]);
}
